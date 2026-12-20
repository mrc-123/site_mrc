import type { Metadata } from "next";
import Header from "@/componets/layout/Header";
import Footer from "@/componets/layout/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://masaken-rc.com.sa"),
  title: "مساكن الرفاهية | تطوير عقاري — جودة وثقة وقيمة مستدامة",
  description:
    "مساكن الرفاهية للتطوير العقاري. نُطور مشاريع سكنية واستثمارية في المملكة العربية السعودية بمعايير عالمية، تفاصيل مدروسة، ومواقع استراتيجية.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "مساكن الرفاهية — تطوير عقاري بمعايير عالمية",
    description:
      "مشاريع سكنية واستثمارية تجمع بين جودة التنفيذ واختيار المواقع وتفاصيل معماريّة مدروسة.",
    type: "website",
    locale: "ar_SA",
    url: "https://masaken-rc.com.sa",
    siteName: "مساكن الرفاهية",
  },
  twitter: {
    card: "summary_large_image",
    title: "مساكن الرفاهية — تطوير عقاري بمعايير عالمية",
    description:
      "مشاريع سكنية واستثمارية تجمع بين جودة التنفيذ واختيار المواقع وتفاصيل معماريّة مدروسة.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
