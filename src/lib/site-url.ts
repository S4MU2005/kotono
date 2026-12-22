/** Endereço público do site para metadados. A Netlify define `URL`; sem ela, o servidor local. */
export function siteUrl(value: string | undefined = process.env.URL): URL {
  const fallback = new URL("http://localhost:3000");
  if (!value || !URL.canParse(value)) return fallback;
  const url = new URL(value);
  return url.protocol === "https:" || url.protocol === "http:" ? url : fallback;
}
