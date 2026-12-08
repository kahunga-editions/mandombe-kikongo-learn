import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanMandombe } from "@/lib/mandombeText";
import { Mic, Square, Save, RotateCcw, Ban } from "lucide-react";

type Word = { word: string; blocked: number; example: string };
type Item = { word: string; status: string };

// Encode mono Float32 samples as 16-bit WAV (keeps original quality, no lossy codec).
function encodeWav(chunks: Float32Array[], rate: number): Blob {
  const len = chunks.reduce((n, c) => n + c.length, 0);
  const buf = new ArrayBuffer(44 + len * 2);
  const v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + len * 2, true); w(8, "WAVE"); w(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, "data"); v.setUint32(40, len * 2, true);
  let o = 44;
  for (const c of chunks) for (let i = 0; i < c.length; i++) { const s = Math.max(-1, Math.min(1, c[i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Blob([buf], { type: "audio/wav" });
}

function WordRow({ w, done, onSaved }: { w: Word; done?: string; onSaved: (s: string) => void }) {
  const [rec, setRec] = useState(false);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [spelling, setSpelling] = useState("");
  const stop = useRef<() => void>();

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, echoCancellation: false, autoGainControl: false } });
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const chunks: Float32Array[] = [];
    proc.onaudioprocess = (e) => chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    src.connect(proc); proc.connect(ctx.destination);
    stop.current = () => { proc.disconnect(); src.disconnect(); stream.getTracks().forEach((t) => t.stop()); setBlob(encodeWav(chunks, ctx.sampleRate)); ctx.close(); };
    setBlob(null); setRec(true);
  };

  const save = async (status: string, file?: Blob) => {
    setBusy(true);
    let path: string | null = null;
    if (file) {
      path = `${w.word}/${Date.now()}.wav`;
      const { error } = await supabase.storage.from("voice-raw-recordings").upload(path, file, { contentType: "audio/wav" });
      if (error) { alert(error.message); setBusy(false); return; }
    }
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("voice_studio_items").insert({ word: w.word, storage_path: path, status, corrected_spelling: spelling || null, created_by: u.user?.id });
    setBusy(false); setBlob(null); onSaved(status);
  };

  return (
    <div className="border rounded-lg p-4 space-y-3" data-testid={`row-${w.word}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mandombe text-4xl leading-[1.8]">{cleanMandombe(w.word)}</div>
          <div className="text-sm text-muted-foreground">{w.word} · {w.blocked} phrases · <i>{w.example}</i></div>
          <div className="font-mandombe text-xl leading-[1.8] mt-1">{cleanMandombe(w.example)}</div>
        </div>
        {done && <span className="text-xs rounded bg-secondary px-2 py-1">{done === "recorded" ? "Saved" : "Skipped"}</span>}
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {!rec ? <Button size="sm" onClick={start} disabled={busy}><Mic className="w-4 h-4 mr-1" />Record</Button>
          : <Button size="sm" variant="destructive" onClick={() => { stop.current?.(); setRec(false); }}><Square className="w-4 h-4 mr-1" />Stop</Button>}
        {blob && <audio controls src={URL.createObjectURL(blob)} className="h-8" />}
        {blob && <Button size="sm" onClick={() => save("recorded", blob)} disabled={busy}><Save className="w-4 h-4 mr-1" />Save</Button>}
        {blob && <Button size="sm" variant="outline" onClick={start}><RotateCcw className="w-4 h-4 mr-1" />Record again</Button>}
        <Button size="sm" variant="ghost" onClick={() => save("skipped")} disabled={busy}><Ban className="w-4 h-4 mr-1" />Wrong / not needed</Button>
        <Input className="w-48 h-8" placeholder="Correct spelling" value={spelling} onChange={(e) => setSpelling(e.target.value)} />
      </div>
    </div>
  );
}

export default function AdminVoiceStudio() {
  const { isAdmin, loading } = useAuth();
  const nav = useNavigate();
  const [done, setDone] = useState<Record<string, string>>({});
  const [list, setList] = useState<Word[]>([]);
  useEffect(() => { if (!loading && !isAdmin) nav("/"); }, [loading, isAdmin, nav]);
  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("voice_studio_items").select("word,status").then(({ data }) => {
      const m: Record<string, string> = {};
      (data as Item[] | null)?.forEach((i) => (m[i.word] = i.status));
      setDone(m);
    });
  }, [isAdmin]);
  // The prompt list is only delivered to admin accounts, by the server.
  useEffect(() => {
    if (!isAdmin) return;
    supabase.functions.invoke("studio-words", { body: {} }).then(({ data }) => {
      setList(((data as { words?: Word[] } | null)?.words) ?? []);
    });
  }, [isAdmin]);
  if (!isAdmin) return null;
  const remaining = list.filter((w) => !done[w.word]).length;
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container max-w-4xl py-8 space-y-4">
        <h1 className="text-2xl font-bold">Private recording studio</h1>
        <p className="text-sm text-muted-foreground">Only you can open this page. Your recordings are stored privately and are never played on the site; only their Mbuta Matondo conversion can be used. {remaining} of {list.length} words left.</p>
        {list.map((w) => <WordRow key={w.word} w={w} done={done[w.word]} onSaved={(s) => setDone((d) => ({ ...d, [w.word]: s }))} />)}
      </main>
    </div>
  );
}
