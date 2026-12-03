import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veloa (ولوا) — پلتفرم ایجنت‌های هوشمند کار آنلاین و Preply",
  description:
    "دستیار هوشمند رشد، جذب شاگرد و تدریس آنلاین در Preply و پلتفرم‌های بین‌المللی — ایمن، ماژولار و سازگار با هر زبان و ریجن.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#4F46E5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased">
        {children}
      </body>
    </html>
  );
}
