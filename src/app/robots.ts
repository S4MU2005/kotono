import type { MetadataRoute } from "next";

/** Só as páginas públicas interessam a buscadores; o resto exige login. */
export default function robots(): MetadataRoute.Robots {
  const areas = ["dashboard", "account", "learn", "onboarding", "review", "vocab", "writing", "design"];
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/auth/", ...["pt", "en"].flatMap((l) => areas.map((a) => `/${l}/${a}`))] },
  };
}
