import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const clashDisplay = localFont({
  src: [
    { path: "../../public/fonts/ClashDisplay-1.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/ClashDisplay-2.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/ClashDisplay-3.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/ClashDisplay-4.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-clash-display",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "../../public/fonts/Satoshi-1.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/Satoshi-2.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/Satoshi-3.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const spaceMono = localFont({
  src: [
    { path: "../../public/fonts/SpaceMono-Regular.ttf", weight: "400", style: "normal" },
    { path: "../../public/fonts/SpaceMono-Bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-space-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RexumeX - ATS Resume Builder",
  description: "Build a resume that passes ATS parsers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${clashDisplay.variable} ${satoshi.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-body bg-surface text-ink selection:bg-sky/20 selection:text-sky-deep">
        {children}
      </body>
    </html>
  );
}
