"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useHydratedAppStore } from "@/hooks/useHydratedStore";
import { useAppStore } from "@/store/useAppStore";
import { useShare } from "@/hooks/useShare";
import { getRandomQuote } from "@/utils/quoteUtils";
import { allQuotes } from "@/constants/quotes";
import { Quote } from "@/constants/quotes/types";

export default function Home() {
  const { isHydrated, streak } = useHydratedAppStore();
  const userId = useAppStore((state) => state.userId);
  const { shareQuote, isSharing } = useShare();

  const [isExpanded, setIsExpanded] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const quoteRef = useRef<HTMLDivElement>(null);

  // 현재 KST(한국 표준시) 날짜 문자열 반환 (예: "2026-02-25")
  const getTodayDateString = () => {
    const kst = new Date(new Date().getTime() + 9 * 3600000);
    return kst.toISOString().split("T")[0];
  };

  useEffect(() => {
    if (!isHydrated) return;

    const fetchDailyQuote = () => {
      try {
        const todayStr = getTodayDateString();
        const storedData = localStorage.getItem("dailyQuote");

        // [조건 A] 저장된 날짜가 오늘 날짜와 정확히 일치한다면
        if (storedData) {
          const parsedData = JSON.parse(storedData);
          if (parsedData.date === todayStr && parsedData.quote) {
            setQuote(parsedData.quote);
            setIsLoading(false);
            return;
          }
        }

        // [조건 B] 비어있거나 날짜가 다르다면 전체 풀에서 랜덤 추출
        const newQuote = getRandomQuote(allQuotes);

        // localStorage에 덮어쓰기
        localStorage.setItem("dailyQuote", JSON.stringify({
          date: todayStr,
          quote: newQuote
        }));

        setQuote(newQuote);
      } catch (error) {
        console.error("Failed to load or save daily quote:", error);
        // 에러 발생 시 폴백으로 무작위 명언 할당
        setQuote(getRandomQuote(allQuotes));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDailyQuote();
  }, [isHydrated]);

  const handleRandomPick = () => {
    setIsExpanded(false);
    // 버튼 클릭 시에는 기존에 보지 못했던 진정한 랜덤 명언 제공 (저장하지 않음, 일회성)
    setQuote(null);
    setTimeout(() => {
      setQuote(getRandomQuote(allQuotes));
    }, 100);
  };

  // 로딩 중이거나 마운트 전에는 레이아웃이 동일한 빈 화면(스켈레톤)을 렌더링
  if (!isHydrated || isLoading) {
    return <main className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#F9F6F0]" />;
  }

  // 사자성어 뜻 파싱 방어 로직 (데이터 구조에 따라 "-" 유무 체크)
  const meaningParts = quote?.meaning ? quote.meaning.split(" - ") : [];
  const hanja = meaningParts.length > 1 ? meaningParts[0] : "";
  const meaningText = meaningParts.length > 1 ? meaningParts.slice(1).join(" - ") : (quote?.meaning || "");

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 max-w-md mx-auto w-full relative">
      {/* 윗부분 상태 배지 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        className="absolute top-12 text-sm font-medium tracking-widest text-[#C5A059]"
      >
        {streak}일째 사색 중
      </motion.div>

      {/* 컨텐츠 및 인터랙션 전체 영역 */}
      <div className="w-full flex flex-col items-center mt-16 min-h-[360px]">
        {/* 명언 표시 & 뜻풀이 영역 (새 명언 갱신 시 애니메이션 적용) */}
        <AnimatePresence mode="wait">
          {quote && (
            <motion.div
              key={quote.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="w-full flex flex-col items-center"
            >
              {/* 이미지 캡처 대상 영역 */}
              <div
                ref={quoteRef}
                className="w-full text-center py-10 px-4 relative flex flex-col items-center justify-center bg-[#F9F6F0]"
              >
                <h1 className="text-3xl md:text-4xl leading-relaxed tracking-wide font-semibold text-[#1A1A1A] break-keep">
                  &ldquo;{quote.text}&rdquo;
                </h1>
                <p className="mt-8 text-sm opacity-70 tracking-wider">
                  - {quote.author} -
                </p>

                {/* 워터마크 로고 & URL (실제 화면에서는 투명하게, 캡처된 이미지에 포함) */}
                <div className="mt-12 text-[#1A1A1A] opacity-20 flex flex-col items-center">
                  <span className="text-xs font-bold tracking-widest mb-1">하루 한줄</span>
                  <span className="text-[10px] tracking-widest font-serif">
                    haru-hanjul.com?ref={userId.slice(0, 8)}
                  </span>
                </div>
              </div>

              {/* 뜻풀이 보기 토글 (명언 바로 아래에서 시선 연장 유도) */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-6 px-4 py-2 font-serif text-[#C5A059] text-sm tracking-widest hover:text-[#9c7b40] transition-colors focus:outline-none flex flex-col items-center gap-1 cursor-pointer"
                aria-label="의미 보기"
              >
                <span>{isExpanded ? "접어두기" : "깊은 뜻 읽어보기"}</span>
                <motion.div
                  animate={isExpanded ? { rotate: 180, y: 0 } : { rotate: 0, y: [0, 3, 0] }}
                  transition={{
                    y: isExpanded ? { duration: 0 } : { repeat: Infinity, duration: 1.5, ease: "easeInOut" },
                    rotate: { duration: 0.3 }
                  }}
                  className="text-[10px] opacity-70 mt-1"
                >
                  ▼
                </motion.div>
              </button>

              {/* 뜻풀이 여닫힘 애니메이션 영역 */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: "1rem" }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                    className="w-full overflow-hidden"
                  >
                    <div className="bg-white/50 p-6 rounded-2xl border border-[rgba(26,26,26,0.05)] text-center backdrop-blur-sm">
                      {hanja && (
                        <h2 className="text-xl font-bold text-[#7A1E1E] mb-2 tracking-widest">
                          {hanja}
                        </h2>
                      )}
                      <p className="text-[#1A1A1A] font-medium mb-5 opacity-90 break-keep">
                        {meaningText}
                      </p>
                      <p className="text-sm leading-relaxed opacity-75 break-keep">
                        {quote.commentary}
                      </p>
                      <p className="mt-5 text-xs italic opacity-40 font-serif">
                        {quote.translation}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 하단 액션 버튼들 (명언이 렌더링된 이후 노출 보장) */}
        {quote && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="w-full flex flex-col items-center mt-12 mb-8"
          >
            {/* 수직선 구분선 */}
            <div className="w-[1px] h-12 bg-[#1A1A1A] opacity-10 mb-8" />

            <div className="flex flex-row items-center gap-3">
              <button
                onClick={handleRandomPick}
                className="px-6 py-2 rounded-full border border-[#1A1A1A] text-[#1A1A1A] text-xs font-medium tracking-widest hover:bg-[#1A1A1A] hover:text-[#F9F6F0] transition-colors opacity-60 hover:opacity-100 cursor-pointer"
              >
                다른 문장 만나기
              </button>

              <button
                onClick={() => shareQuote(quoteRef)}
                disabled={isSharing}
                className="px-6 py-2 rounded-full border border-[#C5A059] text-[#C5A059] text-xs font-medium tracking-widest hover:bg-[#C5A059] hover:text-white transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSharing ? (
                  "캡처 중..."
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                      <polyline points="16 6 12 2 8 6"></polyline>
                      <line x1="12" y1="2" x2="12" y2="15"></line>
                    </svg>
                    마음 나누기
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </main>
  );
}
