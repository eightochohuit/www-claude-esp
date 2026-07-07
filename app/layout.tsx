import type { Metadata } from "next";
import "./globals.css";
import { SignupModal } from "./signup-modal";

export const metadata: Metadata = {
  title: "Join the list",
  description: "Sign up to stay in touch.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
        <SignupModal />
      </body>
    </html>
  );
}
