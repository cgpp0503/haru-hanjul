"use client";

import { useRef } from "react";
import { Quote } from "@/constants/quotes/types";
import { useShare } from "@/hooks/useShare";
import { useAppStore } from "@/store/useAppStore";
import { motion } from "framer-motion";

interface ShareableQuoteProps {
    quote: Quote;
}

export default function ShareableQuote({ quote }: ShareableQuoteProps) {
    const quoteRef = useRef<HTMLDivElement>(null);
    const { shareQuote, isSharing } = useShare();
    const userId = useAppStore((state) => state.userId);

    return (
        <div className="w-full flex flex-col items-center">
            {/* 캡처 대상 영역 */}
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

                {/* 워터마크 로고 & URL (실제 화면에서는 아주 흐리게 보이지만, 캡처된 이미지에 포함됨) */}
                <div className="mt-12 text-[#1A1A1A] opacity-20 flex flex-col items-center">
                    <span className="text-xs font-bold tracking-widest mb-1">하루 한줄</span>
                    <span className="text-[10px] tracking-widest font-serif">haru-hanjul.com?ref={userId.slice(0, 8)}</span>
                </div>
            </div>

            {/* 공유버튼 (버튼 자체는 캡처 영역 바깥에 위치) */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => shareQuote(quoteRef)}
                disabled={isSharing}
                className="mt-6 px-6 py-2 rounded-full border border-[#C5A059] text-[#C5A059] text-sm font-medium tracking-widest hover:bg-[#C5A059] hover:text-white transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
                {isSharing ? (
                    "캡처 중..."
                ) : (
                    <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                            <polyline points="16 6 12 2 8 6"></polyline>
                            <line x1="12" y1="2" x2="12" y2="15"></line>
                        </svg>
                        마음 나누기
                    </>
                )}
            </motion.button>
        </div>
    );
}
