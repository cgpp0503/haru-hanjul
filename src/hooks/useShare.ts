import { useCallback, useState } from "react";
import { toPng } from "html-to-image";
import { useAppStore } from "@/store/useAppStore";

export function useShare() {
    const [isSharing, setIsSharing] = useState(false);
    const userId = useAppStore((state) => state.userId);

    const shareQuote = useCallback(async (elementRef: React.RefObject<HTMLElement | null>) => {
        if (!elementRef.current || isSharing) return;

        try {
            setIsSharing(true);

            // 모바일 환경 등에서 폰트 렌더링이 완료된 후 캡처되도록 옵션 설정
            const dataUrl = await toPng(elementRef.current, {
                cacheBust: true,
                pixelRatio: 2, // 고해상도 캡처
                style: {
                    // 캡처 시에만 특별히 적용할 스타일이 있다면 여기에 지정
                    background: "#F9F6F0",
                },
            });

            const shareUrl = `https://haru-hanjul.com?ref=${userId}`;
            const shareData = {
                title: "하루 한줄 - 10초의 사색",
                text: "오늘 당신에게 찾아온 문장을 확인해 보세요.",
                url: shareUrl,
            };

            // 1. Web Share API 지원 및 이미지 파일 공유 가능 여부 확인 (모바일 네이티브 공유)
            if (navigator.share) {
                try {
                    // dataUrl을 File 객체로 변환하여 이미지와 함께 공유 시도
                    const res = await fetch(dataUrl);
                    const blob = await res.blob();
                    const file = new File([blob], "haru-hanjul-quote.png", { type: "image/png" });

                    if (navigator.canShare && navigator.canShare({ files: [file] })) {
                        await navigator.share({
                            ...shareData,
                            files: [file],
                        });
                        return;
                    }

                    // 이미지 공유 미지원 시 텍스트+URL만 공유
                    await navigator.share(shareData);
                    return;
                } catch (error) {
                    // 사용자가 취소한 경우 등 예외 처리 (개발 환경에서만 로그)
                    if (process.env.NODE_ENV === 'development') console.error("Share API failed", error);
                }
            }

            // 2. Fallback: Web Share API 미지원 또는 실패 시 클립보드에 이미지와 URL 복사 유도
            await navigator.clipboard.writeText(`${shareData.title}\n${shareData.url}`);
            alert("링크가 클립보드에 복사되었습니다. 원하는 곳에 붙여넣기 해주세요!");

        } catch (error) {
            if (process.env.NODE_ENV === 'development') console.error("Failed to captured image", error);
            alert("이미지 캡처에 실패했습니다. 다시 시도해 주세요.");
        } finally {
            setIsSharing(false);
        }
    }, [userId, isSharing]);

    return { shareQuote, isSharing };
}
