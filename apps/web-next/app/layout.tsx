import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Boards · Next.js",
  description: "Task manager: SSR + server actions",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
