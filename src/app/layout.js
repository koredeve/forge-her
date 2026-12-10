import "./globals.css";
import Navbar from "@/components/Navbar";
import WorkoutPlayer from "@/components/WorkoutPlayer";
import GlobalModals from "@/components/GlobalModals";
import CoachAssistant from "@/components/CoachAssistant";
import { AuthProvider } from "@/context/AuthContext";
import { FitnessProvider } from "@/context/FitnessContext";
import { Outfit, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap"
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const viewport = {
  themeColor: "#0c0a0f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover"
};

export const metadata = {
  metadataBase: new URL("https://forgeher.vercel.app"),
  title: "FORGE HER — Snatched Waist & Glute Sculpt",
  description:
    "Sculpt your silhouette from within. Snatched waist, hourglass glutes, upright posture, and lifted décolletage. Guided feminine biomechanics with Coach HER.",
  applicationName: "FORGE HER",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FORGE HER"
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: "/favicon.png",
    apple: "/icons/apple-touch-icon.png"
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "FORGE HER",
    title: "FORGE HER — Snatched Waist & Glute Sculpt",
    description: "Cinch your waist, lift your glutes, and align your posture. Guided biomechanics.",
    images: [
      {
        url: "/banners/hero.jpg",
        width: 1200,
        height: 630,
        alt: "FORGE HER Fitness"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "FORGE HER — Snatched Waist & Glute Sculpt",
    description: "Sculpt your silhouette from within.",
    images: ["/banners/hero.jpg"]
  }
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body>
        <AuthProvider>
          <FitnessProvider>
            <Navbar />
            <main>{children}</main>
            <WorkoutPlayer />
            <CoachAssistant />
            <GlobalModals />
          </FitnessProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
