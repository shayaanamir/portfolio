import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shayaan Amir — Software Developer",
  description:
    "Shayaan Amir, Software Developer in Mumbai. Computer Engineering student (CGPA 9.47) working in Python, Java and TypeScript on code analysis tools, AI-powered search, and the services and apps around them.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Preconnect for faster font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* P5 comic design system fonts — loaded via <link> so all DOM elements (incl. CSS3D) get them in all browsers */}
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800;1,900&family=Roboto+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
