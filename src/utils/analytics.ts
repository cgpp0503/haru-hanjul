import { supabase } from "@/lib/supabase";
import { getKSTDateString } from "@/utils/quoteUtils";

export type EventType = "app_visit" | "meaning_expand" | "share_click";

/**
 * 모든 DB 작업은 try-catch로 감싸져 있으며 에러를 throw하지 않습니다. (Silent Fail)
 */
export const analytics = {
    // 1. 유저 정보 백업 (앱 진입 시 1회 호출 유도)
    syncUser: async (userId: string, streak: number) => {
        try {
            const today = getKSTDateString();

            // upsert: 없으면 insert, 있으면 update
            await supabase.from("users").upsert(
                {
                    id: userId,
                    current_streak: streak,
                    last_visited_date: today
                },
                { onConflict: "id" }
            );
        } catch (error) {
            if (process.env.NODE_ENV === "development") {
                console.error("Supabase syncUser Error:", error);
            }
        }
    },

    // 2. 중요 사용자 액션 트래킹
    trackEvent: async (userId: string, eventType: EventType, metadata: Record<string, unknown> = {}) => {
        try {
            await supabase.from("events").insert([
                {
                    user_id: userId,
                    event_type: eventType,
                    metadata: metadata,
                },
            ]);
        } catch (error) {
            if (process.env.NODE_ENV === "development") {
                console.error("Supabase trackEvent Error:", error);
            }
        }
    },
};
