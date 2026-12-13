"use server";

import { headers } from "next/headers";
import { actionRedirect } from "@/server/i18n/locale";
import { loginSchema } from "@/modules/auth/login-schema";
import { createSupabaseAdminClient } from "@/server/db/supabase-admin";
import { createSupabaseServerClient, getCurrentUserId } from "@/server/db/supabase-server";

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string };

async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0].message };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: "O login ainda não está configurado neste ambiente." };
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${await getOrigin()}/auth/callback` },
  });
  if (error) {
    return {
      status: "error",
      message: "Não foi possível enviar o link agora. Tente de novo em alguns minutos.",
    };
  }
  return { status: "sent", email: parsed.data.email };
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  return actionRedirect("/login");
}

export type DeleteAccountState = { status: "idle" } | { status: "error"; message: string };

export async function deleteAccount(
  _prev: DeleteAccountState,
  formData: FormData,
): Promise<DeleteAccountState> {
  if (String(formData.get("confirm") ?? "").trim().toLowerCase() !== "apagar") {
    return { status: "error", message: 'Digite "apagar" para confirmar.' };
  }
  const userId = await getCurrentUserId();
  if (!userId) return actionRedirect("/login");

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { status: "error", message: "A exclusão de contas não está configurada neste ambiente." };
  }
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    return { status: "error", message: "Não foi possível apagar a conta. Tente de novo." };
  }
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  return actionRedirect("/login?deleted=1");
}
