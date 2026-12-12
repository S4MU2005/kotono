import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/server/db/supabase-server";

/** Destino do link mágico: troca o código pela sessão e leva ao painel. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const failure = new URL("/login?error=link", request.url);
  if (!code) return NextResponse.redirect(failure);

  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.redirect(failure);

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(failure);

  return NextResponse.redirect(new URL("/dashboard", request.url));
}
