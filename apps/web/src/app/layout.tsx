import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ولوآ (Veloa AI) — مرجع ایجنت‌های هوش مصنوعی کار و درآمد دلاری",
  description:
    "مرجع تخصصی ایجنت‌های هوش مصنوعی برای Preply، Upwork، Freelancer و Fiverr — ایمن، ماژولار و ۱۰۰٪ منطبق با قوانین پلتفرم‌ها.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#08060c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className="dark">
      <body className="min-h-screen bg-[#08060c] text-[#f9f7fa] antialiased selection:bg-purple-500/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
