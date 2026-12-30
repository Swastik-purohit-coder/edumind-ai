import type { Metadata } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/features/auth/auth-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EduMind AI — Student Performance Prediction & Personalized Learning",
  description:
    "Academic analytics platform providing ML-powered student grade estimation and structured learning guidance.",
  icons: {
    icon: "/Neon%20Book%20and%20Graduation%20Cap%20Logo.png",
    shortcut: "/Neon%20Book%20and%20Graduation%20Cap%20Logo.png",
    apple: "/Neon%20Book%20and%20Graduation%20Cap%20Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${instrumentSerif.variable}`}>
      <body className="min-h-screen bg-[#F8F9F6] text-[#172B3A] antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
