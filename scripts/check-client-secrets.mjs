// Falha o build se algum segredo aparecer nos arquivos enviados ao navegador.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const STATIC_DIR = path.join(process.cwd(), ".next", "static");
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

// Segredos e gabaritos de exercícios: nenhum dos dois pode chegar ao navegador.
const patterns = [/sb_secret_/, /service_role/, /\bsk-[A-Za-z0-9]{16,}/, /answerKey/, /knownErrors/];
// Valores literais das chaves do .env.local (as que existirem nesta máquina).
const literals = ["SUPABASE_SECRET_KEY", "AZURE_SPEECH_KEY"]
  .map((name) => [name, process.env[name]])
  .filter(([, value]) => value && value.length > 8);

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(js|css|html|json|map)$/.test(entry)) yield full;
  }
}

if (!existsSync(STATIC_DIR)) {
  console.error("check-client-secrets: .next/static não existe. Rode o build antes.");
  process.exit(1);
}

const leaks = [];
for (const file of walk(STATIC_DIR)) {
  const content = readFileSync(file, "utf8");
  for (const [name, value] of literals) {
    if (content.includes(value)) leaks.push(`${path.relative(process.cwd(), file)} (${name})`);
  }
  for (const pattern of patterns) {
    if (pattern.test(content)) leaks.push(`${path.relative(process.cwd(), file)} (${pattern.source.slice(0, 20)})`);
  }
}

if (leaks.length > 0) {
  console.error("Segredo encontrado no bundle do cliente:\n" + leaks.join("\n"));
  process.exit(1);
}
console.log("check-client-secrets: nenhum segredo no bundle do cliente.");
