import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BurjoSmart - Sistem Informasi Manajemen Burjo",
  description: "Digital ordering system for Burjo Raya",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
