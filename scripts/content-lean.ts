// Gera supabase/seed/lean.sql (cópia enxuta do conteúdo para o banco).
// Uso: npm run content:lean. Depois, aplique o arquivo no Supabase (conector ou SQL Editor).
import { writeFileSync } from "node:fs";
import { courses } from "../content/index";
import { buildLeanSql } from "../src/modules/content/lean-sql";

const sql = buildLeanSql(courses);
writeFileSync("supabase/seed/lean.sql", sql);
console.log(`Gerado supabase/seed/lean.sql (${sql.length} bytes). Aplique no Supabase se mudou.`);
