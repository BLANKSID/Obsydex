import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Loader } from "@/components/Loader";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PRAMA · Prove reality, don't detect fakes",
  description:
    "PRAMA is a cryptographic alibi engine that mathematically proves where you were, when you were there, producing court-admissible evidence that survives hostile legal scrutiny.",
  applicationName: "PRAMA",
  authors: [{ name: "PRAMA" }],
  keywords: [
    "cryptographic alibi",
    "proof of location",
    "zero knowledge",
    "deepfake defense",
    "biometric attestation",
    "blockchain provenance",
  ],
  openGraph: {
    title: "PRAMA · Prove reality, don't detect fakes",
    description:
      "Continuous, biometrically bound, zero-knowledge proof of where you were and when. Court-admissible.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0907",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        <Loader />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
