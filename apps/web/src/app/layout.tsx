import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google";

import "./globals.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Realmory",
  description: "Session prep, campaign memory, and live table tools for tabletop RPG game masters.",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f4eee0",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`r-root r-ledger ${interTight.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("realmory-theme");if(t&&["atlas","ledger","cinder"].indexOf(t)!==-1){document.documentElement.className=document.documentElement.className.replace(/r-\\w+/g,"").trim()+" r-root r-ledger"}}catch(e){}})()`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        style={{ margin: 0, padding: 0, background: "var(--bg)", color: "var(--ink)" }}
      >
        {children}
      </body>
    </html>
  );
}
