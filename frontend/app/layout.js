
import { Suspense } from "react";
import Navbar from "@/components/Navbar.jsx";
import { SearchProvider } from "@/context/SearchContext";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";
import MapProvider from "../components/MapProvider";
import Script from "next/script";

export const metadata = {
  title: "QuickPG — Find Your Perfect PG",
  description: "Find your perfect PG accommodation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Google AdSense */}
        <meta
          name="google-adsense-account"
          content="ca-pub-1511547066246038"
        />
      </head>

      <body className="min-h-screen bg-white">
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1511547066246038"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="beforeInteractive"
        />

        <MapProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <SearchProvider>
                <Navbar />
                {children}
              </SearchProvider>
            </Suspense>
          </AuthProvider>
        </MapProvider>
      </body>
    </html>
  );
}
