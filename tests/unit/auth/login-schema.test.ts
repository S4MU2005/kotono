import { describe, expect, it } from "vitest";
import { loginSchema } from "@/modules/auth/login-schema";

describe("loginSchema", () => {
  it("aceita e-mail válido e normaliza espaços e maiúsculas", () => {
    expect(loginSchema.parse({ email: "  Aluno@Exemplo.COM " })).toEqual({ email: "aluno@exemplo.com" });
  });
  it("rejeita e-mail vazio", () => {
    expect(loginSchema.safeParse({ email: "" }).success).toBe(false);
  });
  it("rejeita e-mail inválido", () => {
    expect(loginSchema.safeParse({ email: "aluno@" }).success).toBe(false);
  });
  it("mensagem de erro em português", () => {
    const result = loginSchema.safeParse({ email: "x" });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].message).toBe("Digite um e-mail válido.");
  });
});
