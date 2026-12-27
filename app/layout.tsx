import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Nav from "../components/Nav";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-body" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "StackSleuth — Errors, explained",
  description: "Paste any error or describe it in your own words. StackSleuth explains what broke, the likely causes ranked, and the exact fix.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={archivo.variable + " " + mono.variable}>
        <Nav />
        {children}
        <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 border-t-[1.5px] border-[#101014] px-4 py-6 text-sm text-[#5a5a60] sm:px-6">
          <p>StackSleuth is an explainable pattern engine. It runs entirely in your browser — no error text is uploaded.</p>
          <p className="font-mono2 uppercase tracking-widest">Built by Tanushka Kamle</p>
        </footer>
      </body>
    </html>
  );
}
