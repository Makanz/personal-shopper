import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Shopper",
  description: "Next.js app with Node.js backend",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
