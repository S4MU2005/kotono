import Link from "next/link";
import { signOut } from "@/server/actions/auth";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-grid">
        <nav className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3">
          <Link href="/dashboard" className="font-semibold">
            Kotono
          </Link>
          <div className="flex items-center gap-4 text-small">
            <Link href="/learn" className="text-ai underline-offset-4 hover:underline">
              Trilha
            </Link>
            <Link href="/account" className="text-ai underline-offset-4 hover:underline">
              Conta
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-ai underline-offset-4 hover:underline">
                Sair
              </button>
            </form>
          </div>
        </nav>
      </header>
      {children}
    </div>
  );
}
