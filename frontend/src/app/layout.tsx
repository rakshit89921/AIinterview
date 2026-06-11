import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/shared/Toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "InterviewAI — AI-Powered Mock Interview Platform",
  description: "Ace your next tech interview with AI-generated questions, real-time evaluation, and personalized improvement plans. Practice with InterviewAI.",
  keywords: ["mock interview", "AI interview", "tech interview practice", "interview preparation"],
  openGraph: {
    title: "InterviewAI — AI-Powered Mock Interview Platform",
    description: "Ace your next tech interview with AI-powered mock interviews",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
