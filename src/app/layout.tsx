import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "POCKET PEDAL — Small bike. Giant world.",
  description: "A miniature BMX adventure through oversized everyday worlds."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
