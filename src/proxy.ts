import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import {
  isUiLocale,
  localeFromAcceptLanguage,
  localeOfPath,
  localizePath,
  stripLocale,
  UI_LOCALE_COOKIE,
  type UiLocale,
} from "@/modules/i18n/locales";

const PROTECTED_PREFIXES = ["/dashboard", "/account", "/learn", "/onboarding", "/review", "/vocab", "/writing"];
/** Rotas fora do prefixo de idioma (Route Handlers). */
const UNLOCALIZED = ["/auth/"];

function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function preferredLocale(request: NextRequest): UiLocale {
  const cookie = request.cookies.get(UI_LOCALE_COOKIE)?.value;
  return isUiLocale(cookie) ? cookie : localeFromAcceptLanguage(request.headers.get("accept-language"));
}

function withLocaleCookie(response: NextResponse, locale: UiLocale, request: NextRequest) {
  if (request.cookies.get(UI_LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(UI_LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return response;
}

function redirectToLogin(request: NextRequest, locale: UiLocale, from?: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}/login`;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  from?.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return withLocaleCookie(redirect, locale, request);
}

/**
 * 1. Endereço sem idioma → /pt/... ou /en/... (cookie ou idioma do navegador).
 * 2. Mantém o cookie de idioma igual à URL (Server Actions dependem dele).
 * 3. Renova a sessão do Supabase e barra páginas protegidas sem login.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (UNLOCALIZED.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const locale = localeOfPath(pathname);
  if (!locale) {
    const url = request.nextUrl.clone();
    url.pathname = localizePath(pathname, preferredLocale(request));
    url.search = search;
    return NextResponse.redirect(url);
  }

  const route = stripLocale(pathname);
  const env = getPublicSupabaseEnv();
  if (!env) {
    return isProtected(route) ? redirectToLogin(request, locale) : withLocaleCookie(NextResponse.next(), locale, request);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims && (isProtected(route) || route === "/practice")) {
    return redirectToLogin(request, locale, response);
  }
  return withLocaleCookie(response, locale, request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt$|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?|mp3|ico)$).*)"],
};
