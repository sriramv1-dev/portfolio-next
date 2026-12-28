import type { Metadata, Viewport } from "next";
import { Playwrite_DK_Uloopet, Noto_Sans } from "next/font/google";
import { JourneyProvider } from "@/features/journey";
import { Navbar } from "@/features/navigation";
import { ThemeProvider } from "@/context/ThemeContext";
import { GITHUB_URL, HEADLINE, LINKEDIN_URL } from "@/data/profile";
import { themeInitScript } from "@/lib/theme";
import "../styles/globals.css";

const playwrite = Playwrite_DK_Uloopet({
  variable: "--font-playwrite",
  weight: ["100", "200", "300", "400"],
});

const notoSans = Noto_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const DESCRIPTION = `${HEADLINE} building React applications for healthcare, financial services and HR/payroll. See my experience, skills and projects.`;

export const metadata: Metadata = {
  metadataBase: new URL('https://sriram-voonna-portfolio.vercel.app'),
  title: {
    default: `Sriram Voonna | ${HEADLINE}`,
    template: '%s | Sriram Voonna',
  },
  description: DESCRIPTION,
  keywords: ['Sriram Voonna', HEADLINE, 'React developer', 'JavaScript', 'TypeScript'],
  alternates: { canonical: '/' },
  openGraph: {
    title: `Sriram Voonna | ${HEADLINE}`,
    description: DESCRIPTION,
    url: '/',
    siteName: 'Sriram Voonna Portfolio',
    type: 'website',
  },
};

// Gives the page the size of the iPhone's safe area. The bars and the body leave it free.
export const viewport: Viewport = { viewportFit: 'cover' };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${playwrite.variable} ${notoSans.variable}`}>
      <head>
        {/* Sets the theme before first paint. Built from constants only, never user input. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Sriram Voonna',
              jobTitle: HEADLINE,
              url: 'https://sriram-voonna-portfolio.vercel.app',
              sameAs: [LINKEDIN_URL, GITHUB_URL],
              knowsAbout: [
                'React',
                'TypeScript',
                'JavaScript',
                'Node.js',
                'Java',
                'Spring Boot',
                'GraphQL',
                'AWS',
              ],
            }),
          }}
        />
        <ThemeProvider>
          {/* Around the top bar too, because the skill search is there */}
          <JourneyProvider>
            <Navbar />
            {children}
          </JourneyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
