// ─────────────────────────────────────────────────────────────
// 모든 화면을 감싸는 "공통 틀" (layout)
// 여기서 정한 설정(언어, 제목, 글꼴 등)이 모든 페이지에 적용됩니다.
// ─────────────────────────────────────────────────────────────
import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { BottomTabs } from "@/components/bottom-tabs";
import { getCurrentMember } from "@/lib/session";
import { GlobalBar } from "@/components/global-bar";

// 애플 기기(SF Pro)가 아닌 곳에서 쓰는 대체 글꼴 Inter (영문·숫자용). 배포할 때 사이트 안에 함께 저장되어 외부 접속 없이 보입니다.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// 제목용 한글 글꼴: 노토 산스 KR 굵게(900). 빌드할 때 사이트 안에 저장되어 외부 접속 없이 보입니다.
const noto = Noto_Sans_KR({
  weight: ["900"],
  subsets: ["latin"],
  variable: "--font-noto",
  display: "swap",
  preload: false,
});

// 브라우저 탭에 보이는 제목과 설명
export const metadata: Metadata = {
  title: "군견훈육중대 주말출근 관리체계",
  description: "주말·공휴일 출근 희망 투표 및 추첨",
  // 아이폰 홈 화면에 추가할 때 아이콘 이름 (아이콘 그림은 src/app/apple-icon.png)
  appleWebApp: { title: "주말출근", capable: true, statusBarStyle: "black" },
};

// 휴대폰 화면 폭에 맞춰 보이도록 하는 설정
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff", // 안드로이드 주소창·앱 상단 색 (흰 상단 바와 맞춤)
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // 간부 계정이면 하단 탭이 "휴가 계산기" 대신 "관리자 메뉴"를 보여 줌 (로그인 전·오류 시에는 일반 탭)
  const officer = await getCurrentMember().then((m) => Boolean(m?.is_officer)).catch(() => false);
  return (
    // lang="ko": 이 사이트가 한국어라는 표시
    <html lang="ko" className={`h-full antialiased ${inter.variable} ${noto.variable}`}>
      <body className="min-h-full flex flex-col">
        {/* 맨 위 얇은 검정 바 (애플 global-nav: 높이 44px, 12px 글자) */}
        <GlobalBar />
        {children}
        {/* 아래 고정 탭: 주말출근 투표 / 휴가 계산기 */}
        <BottomTabs officer={officer} />
      </body>
    </html>
  );
}
