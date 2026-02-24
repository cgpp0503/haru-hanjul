import { createClient } from "@supabase/supabase-js";

// 환경변수가 없어도 앱이 터지지 않도록 방어 로직 추가
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: false, // UUID 기반 익명 서비스이므로 세션 유지 불필요
    },
});
