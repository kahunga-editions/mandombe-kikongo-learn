import { describe, expect, it } from "vitest";
import { safeOrigin } from "../../supabase/functions/_shared/origin.ts";

const req = (origin?: string) =>
  new Request("https://example.test", { headers: origin ? { origin } : {} });

describe("payment return address", () => {
  it("keeps the site's own addresses", () => {
    expect(safeOrigin(req("https://www.nzomikanda.com"))).toBe("https://www.nzomikanda.com");
  });
  it("replaces a foreign or missing address with the site", () => {
    expect(safeOrigin(req("https://evil.example"))).toBe("https://nzomikanda.com");
    expect(safeOrigin(req())).toBe("https://nzomikanda.com");
  });
});
