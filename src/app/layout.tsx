import type { Metadata } from "next";
import { Noto_Serif_KR } from "next/font/google";
import "./globals.css";

// 폰트 최적화 설정
const notoSerifKR = Noto_Serif_KR({
  weight: ["300", "400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-serif-kr",
});

export const metadata: Metadata = {
  title: "하루 한줄 | 사색 루틴",
  description: "10초의 머무름, 긴 여운",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSerifKR.variable} font-serif`}>
      <body className="bg-[#F9F6F0] text-[#1A1A1A] antialiased min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
