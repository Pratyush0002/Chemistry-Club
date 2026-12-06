import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chemistry Club | By Anuj Sir — Notes, Quizzes & Papers",
  description:
    "Explore, Experiment, Innovate. Official Chemistry Club learning portal by Anuj Sir with Study Notes, Interactive Quizzes, Question Papers, and Student-Teacher Dashboards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-amber-400/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
