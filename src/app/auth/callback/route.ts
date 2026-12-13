import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/server/db/supabase-server";
import { isUiLocale, DEFAULT_UI_LOCALE, UI_LOCALE_COOKIE } from "@/modules/i18n/locales";

/** Destino do link mágico: troca o código pela sessão e leva ao painel. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const cookie = request.cookies.get(UI_LOCALE_COOKIE)?.value;
  const locale = isUiLocale(cookie) ? cookie : DEFAULT_UI_LOCALE;
  const failure = new URL(`/${locale}/login?error=link`, request.url);
  if (!code) return NextResponse.redirect(failure);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(failure);

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(failure);

  return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
}
