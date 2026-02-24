import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import { getKSTDateString } from "@/utils/quoteUtils";

interface AppState {
    userId: string;
    streak: number;
    lastVisitedDate: string | null;
    checkIn: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            userId: uuidv4(),
            streak: 0,
            lastVisitedDate: null,

            checkIn: () => {
                const today = getKSTDateString();
                const { lastVisitedDate, streak } = get();

                // 중복 출석 방어
                if (lastVisitedDate === today) return;

                let newStreak = streak;

                if (!lastVisitedDate) {
                    // 첫 방문
                    newStreak = 1;
                } else {
                    const todayDate = new Date(today);
                    const lastDate = new Date(lastVisitedDate);
                    const diffTime = todayDate.getTime() - lastDate.getTime();
                    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

                    if (diffDays === 1) {
                        newStreak += 1;
                    } else if (diffDays > 1) {
                        newStreak = 1;
                    }
                }

                set({
                    streak: newStreak,
                    lastVisitedDate: today
                });
            },
        }),
        {
            name: "haru-hanjul-storage",
            // SSR 환경(localStorage 없음) 크래시 방어 로직 추가
            storage: createJSONStorage(() =>
                typeof window !== "undefined" ? window.localStorage : {
                    getItem: () => null,
                    setItem: () => { },
                    removeItem: () => { },
                } as unknown as Storage
            ),
        }
    )
);
