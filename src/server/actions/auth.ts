"use server";

import { headers } from "next/headers";
import { actionRedirect } from "@/server/i18n/locale";
import { getActionMessages } from "@/server/i18n/messages";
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
  const t = await getActionMessages();
  const parsed = loginSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", message: t.login.invalidEmail };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: t.login.notAvailable };
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: { emailRedirectTo: `${await getOrigin()}/auth/callback` },
  });
  if (error) {
    return {
      status: "error",
      message: t.login.sendFailed,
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
  const t = await getActionMessages();
  // Aceita a palavra nos dois idiomas da interface.
  const typed = String(formData.get("confirm") ?? "").trim().toLowerCase();
  if (typed !== "apagar" && typed !== "delete") {
    return { status: "error", message: t.account.deleteTypeWord.replace("{word}", t.account.deleteWord) };
  }
  const userId = await getCurrentUserId();
  if (!userId) return actionRedirect("/login");

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { status: "error", message: t.account.deleteNotConfigured };
  }
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    return { status: "error", message: t.account.deleteFailed };
  }
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  return actionRedirect("/login?deleted=1");
}
