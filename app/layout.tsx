import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Analytics } from "@/components/analytics";
import { LangProvider } from "@/components/lang-provider";
import { DICTS, LANG_BOOT_SCRIPT } from "@/lib/i18n";

// One family, two widths: Archivo at normal width for the interface, its condensed cut for stamped codes.
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// The server renders French; English visitors get the English title and description in the browser (LangProvider).
export const metadata: Metadata = {
  title: DICTS.fr.meta.title,
  description: DICTS.fr.meta.description,
};

export const viewport: Viewport = {
  themeColor: "#e9ede8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The boot script may set lang="en" before hydration: React must not flag that attribute.
    <html lang="fr" suppressHydrationWarning className={`${archivo.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_BOOT_SCRIPT }} />
      </head>
      <body className="h-full">
        <LangProvider>{children}</LangProvider>
        <Analytics />
      </body>
    </html>
  );
}
