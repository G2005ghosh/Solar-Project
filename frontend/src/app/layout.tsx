import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SolarX - Modern Solar SaaS",
  description: "End-to-end solar project management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
