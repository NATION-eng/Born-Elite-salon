import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Footer } from "@/components/Footer";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { Navbar } from "@/components/Navbar";
import { BRAND } from "@/lib/config";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.slogan}`,
    template: `%s | ${BRAND.shortName} Unisex Salon & Spa`,
  },
  description:
    "Book ahead online for male grooming, female hair & braiding, kids cuts, spa, lashes, nails, club membership, loyalty rewards, and gift cards.",
};

export const viewport: Viewport = {
  themeColor: "#081629",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jakarta.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-white text-ink">
        <CartProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">
            <MotionRoot>{children}</MotionRoot>
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
