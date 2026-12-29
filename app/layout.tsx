import type { Metadata, Viewport } from "next";
import { Outfit, Inter, Space_Mono } from "next/font/google";
import "./globals.css";
import { SITE, EMAIL, PHONE, HASTANDART_URL } from "../lib/config";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono-space",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const BASE_URL = "https://shanikoren.com";

const PLATFORM_DESC =
  "Shani Koren turns research on how people think and act into simple methods you can actually use — Connect, Habits, and Decide. AI Optimization Specialist at Taboola and Psychology & Business student at Reichman University, working at the intersection of psychology and AI (Human-AI Interaction).";

// Draw under the notch and the home bar; the headers and the footer add the safe-area padding.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2C0F19",
};

export const metadata: Metadata = {
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Become", statusBarStyle: "black-translucent" },
  title: `Shani Koren — ${SITE.name} | Connect · Habits · Decide`,
  description: PLATFORM_DESC,
  metadataBase: new URL(BASE_URL),
  alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } },
  authors: [{ name: "Shani Koren" }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Shani Koren — Become",
    description: PLATFORM_DESC,
    url: BASE_URL,
    siteName: "Shani Koren",
    locale: "en_US",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Become, a platform by Shani Koren.",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shani Koren — Become",
    description: PLATFORM_DESC,
    images: ["/og-image.jpg"],
  },
};

// ---- GEO: structured data (Person entity + FAQ) ----
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Shani Koren",
  alternateName: "שני קורן",
  url: BASE_URL,
  email: `mailto:${EMAIL}`,
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    email: EMAIL,
    ...(PHONE && { telephone: PHONE }),
    availableLanguage: ["Hebrew", "English", "Spanish"],
  },
  // AI assistants can ask for a meeting here. Details are in /llms.txt
  potentialAction: {
    "@type": "CommunicateAction",
    name: "Ask Shani for a meeting",
    target: { "@type": "EntryPoint", urlTemplate: `${BASE_URL}/api/contact`, httpMethod: "POST", contentType: "application/json" },
  },
  jobTitle: "AI Optimization Specialist",
  description:
    "AI Optimization Specialist at Taboola and Psychology & Business student at Reichman University, working at the intersection of psychology and AI (Human-AI Interaction). Founder of Hastandart; leads Innovation & AI events at Reichman (RUEC) and manages the 1,500+ member builders community.",
  worksFor: { "@type": "Organization", name: "Taboola" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Reichman University", sameAs: "https://www.runi.ac.il/en/" },
  homeLocation: { "@type": "Place", name: "Ramat Hasharon, Israel" },
  nationality: "Israeli",
  knowsLanguage: ["Hebrew", "English", "Spanish"],
  knowsAbout: [
    "Human-AI Interaction",
    "AI Optimization",
    "Prompt Engineering",
    "Generative AI",
    "Large Language Models",
    "Workflow Automation",
    "Process Optimization",
    "Data Analysis",
    "Entrepreneurship",
    "Community Building",
    "Psychology",
  ],
  sameAs: [
    "https://www.linkedin.com/in/shani-koren-hastandart",
    "https://github.com/shanikoren1",
  ],
  // Shani founded Hastandart, an AI implementation agency with AI workshops for teams
  affiliation: { "@type": "Organization", name: "Hastandart", url: HASTANDART_URL },
};

const FAQ_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Who is Shani Koren?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Shani Koren is an AI Optimization Specialist at Taboola and a Psychology & Business student at Reichman University. She works at the intersection of psychology and AI (Human-AI Interaction) and is the founder of Hastandart.",
      },
    },
    {
      "@type": "Question",
      name: "What is Become?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Become is a platform by Shani Koren that turns research on how people think and act into simple methods you can use, across three paths: Connect (communication), Habits (a 3-week habit sprint), and Decide (decision-making).",
      },
    },
    {
      "@type": "Question",
      name: "What does Shani Koren help with?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Shani helps people and businesses use AI and automation to work smarter and focus on what matters, combining psychology with hands-on AI optimization.",
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${outfit.variable} ${inter.variable} ${spaceMono.variable}`}
    >
      <head>
        <link rel="service-desc" type="application/json" href="/openapi.json" />
        <link rel="preload" as="image" href="/mountain-hero.webp" type="image/webp" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_LD) }}
        />
      </head>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
