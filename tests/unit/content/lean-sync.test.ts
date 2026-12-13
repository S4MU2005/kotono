import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { courses } from "../../../content";
import { buildLeanSql } from "@/modules/content/lean-sql";

describe("cópia enxuta do conteúdo no banco", () => {
  it("supabase/seed/lean.sql está em dia com /content", () => {
    const file = readFileSync(path.resolve(__dirname, "../../../supabase/seed/lean.sql"), "utf8").replace(/\r\n/g, "\n");
    // Se falhar: rode `npm run content:lean` e reaplique o arquivo no Supabase.
    expect(buildLeanSql(courses)).toBe(file);
  });
});
