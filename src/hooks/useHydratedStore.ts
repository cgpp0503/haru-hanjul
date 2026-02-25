import { useState, useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

/**
 * Next.js App Router에서 Zustand persist 사용 시 발생하는 
 * HTML(SSR)과 Browser(CSR) 간 렌더링 불일치(Hydration Mismatch)를 방지합니다.
 */
export function useHydratedAppStore() {
    const [isHydrated, setIsHydrated] = useState(false);
    const store = useAppStore(); // 전체 상태 객체

    useEffect(() => {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        setIsHydrated(true);
        // 컴포넌트 마운트 시 즉시 출석 체크 (Silent Check-in)
        store.checkIn();
    }, [store]);

    return {
        isHydrated,
        userId: store.userId,
        streak: store.streak,
        lastVisitedDate: store.lastVisitedDate,
    };
}
