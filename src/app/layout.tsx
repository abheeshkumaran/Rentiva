import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { SplashScreen } from "@/components/SplashScreen";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: `${APP_NAME} — ${APP_TAGLINE}`, template: `%s · ${APP_NAME}` },
  description: "Rent or buy cars, bikes and plots directly from owners. Daily, weekly and monthly rentals, plus outright sales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SplashScreen />
        {children}
      </body>
    </html>
  );
}
