import { describe, expect, it } from "vitest";
import { configuracionSupabaseValida } from "./env";

describe("configuracionSupabaseValida", () => {
  it("requiere URL HTTP(S) y clave", () => {
    expect(configuracionSupabaseValida("https://proyecto.supabase.co", "clave")).toBe(true);
    expect(configuracionSupabaseValida("proyecto.supabase.co", "clave")).toBe(false);
    expect(configuracionSupabaseValida("", "clave")).toBe(false);
    expect(configuracionSupabaseValida("https://proyecto.supabase.co", "")).toBe(false);
  });
});
