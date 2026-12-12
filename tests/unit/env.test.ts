import { describe, expect, it } from "vitest";
import { parsePublicSupabaseEnv, parseServerSupabaseEnv } from "@/lib/supabase/env";

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abcd.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_123",
  SUPABASE_SECRET_KEY: "sb_secret_456",
};

describe("parsePublicSupabaseEnv", () => {
  it("retorna url e chave pública quando válidas", () => {
    expect(parsePublicSupabaseEnv(valid)).toEqual({
      url: "https://abcd.supabase.co",
      publishableKey: "sb_publishable_123",
    });
  });
  it("retorna null quando falta alguma variável", () => {
    expect(parsePublicSupabaseEnv({})).toBeNull();
    expect(parsePublicSupabaseEnv({ NEXT_PUBLIC_SUPABASE_URL: valid.NEXT_PUBLIC_SUPABASE_URL })).toBeNull();
  });
  it("retorna null com URL inválida", () => {
    expect(parsePublicSupabaseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: "nao-e-url" })).toBeNull();
  });
  it("retorna null com valores vazios", () => {
    expect(parsePublicSupabaseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" })).toBeNull();
  });
});

describe("parseServerSupabaseEnv", () => {
  it("inclui a chave secreta", () => {
    expect(parseServerSupabaseEnv(valid)?.secretKey).toBe("sb_secret_456");
  });
  it("retorna null sem a chave secreta", () => {
    expect(parseServerSupabaseEnv({ ...valid, SUPABASE_SECRET_KEY: undefined })).toBeNull();
  });
});
