import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MATCHTOWIN — escape the manor",
  description:
    "A first-person escape-room memory game. Match hidden sigils to break the locks before the clock dies — and mind the traps. Three rooms. Three hearts. The manor keeps what it catches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* black base so fullscreen transitions and slow loads never flash white */}
      <body className="min-h-full flex flex-col bg-black">{children}</body>
    </html>
  );
}
