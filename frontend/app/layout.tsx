import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Tasks",
  description: "Task management app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="client">
      <body className="min-h-screen bg-page-bg text-text-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
