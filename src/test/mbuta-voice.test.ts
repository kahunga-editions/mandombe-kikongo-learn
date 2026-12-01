import { describe, expect, it, vi, afterEach } from "vitest";
import { createMbutaAudio, selectMbutaRecording, type MbutaCatalogue } from "@/lib/mbutaVoice";

const catalogue: MbutaCatalogue = {
  version: 1, voice: "mbuta-matondo",
  entries: [{ lang: "lari", text: "makayabu", url: "/__l5e/assets-v1/test/converted.mp3" }],
};
afterEach(() => vi.unstubAllGlobals());

describe("Mbuta Matondo-only playback", () => {
  it("accepts converted speech in the approved voice", () => {
    expect(selectMbutaRecording(catalogue, "Makayabu.", "lari"))
      .toBe("/__l5e/assets-v1/test/converted.mp3");
  });
  it("never plays a raw human reference recording", () => {
    const raw = { ...catalogue, entries: [{ lang: "lari", text: "makayabu", url: "/audio/lari/phrases/source.mp3" }] };
    expect(selectMbutaRecording(raw, "makayabu", "lari")).toBeNull();
  });
  it("never substitutes another voice", () => {
    expect(selectMbutaRecording({ ...catalogue, voice: "generic" }, "makayabu", "lari")).toBeNull();
  });
  it("never uses a Lari recording for a translation in another language", () => {
    expect(selectMbutaRecording(catalogue, "makayabu", "fr")).toBeNull();
  });
  it("never calls commercial speech services for missing text", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => catalogue });
    vi.stubGlobal("fetch", fetchMock);
    await expect(createMbutaAudio("missing phrase")).rejects.toThrow("unavailable");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/audio/mbuta/manifest.json", { cache: "no-cache" });
  });
});