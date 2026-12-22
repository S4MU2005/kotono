import { notFound } from "next/navigation";
import { SentNotice } from "@/components/landing/sent-notice";

/** Pré-visualização do aviso "link enviado" sem mandar e-mail (só em desenvolvimento). */
export default function LandingPreview() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto w-full max-w-sm px-6 py-16">
      <SentNotice email="aluno@exemplo.com" />
    </main>
  );
}
