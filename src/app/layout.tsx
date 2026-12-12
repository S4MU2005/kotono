import type { Metadata } from "next";
import { ThemeScript } from "@/components/theme/theme-script";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kotono",
  description: "Aprenda japonês e coreano do zero à conversa.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${fontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col bg-paper text-body text-ink">
        {children}
      </body>
    </html>
  );
}
