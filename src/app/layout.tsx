import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stroller Shop",
  description: "Order processing backend for stroller e-commerce",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
