import { Quote } from "@/constants/quotes/types";

/**
 * 무조건 KST(Asia/Seoul) 기준의 현재 날짜 객체를 반환합니다.
 */
export function getKSTDate(): Date {
    const now = new Date();
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utc + 9 * 3600000); // UTC + 9
}

/**
 * KST 기준 "YYYY-MM-DD" 포맷 반환. (고정 난수 시드로 활용)
 */
export function getKSTDateString(): string {
    const kst = getKSTDate();
    const year = kst.getFullYear();
    const month = String(kst.getMonth() + 1).padStart(2, "0");
    const day = String(kst.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * 1. 문자열 해시 함수 (djb2 유사 알고리즘)
 * 날짜 문자열 "YYYY-MM-DD"를 고유한 양의 정수(32bit) 시드로 변환합니다.
 */
function generateSeedFromDate(dateStr: string): number {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
        const char = dateStr.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash; // 32비트 정수로 변환
    }
    return Math.abs(hash);
}

/**
 * 2. LCG (Linear Congruential Generator) 난수 생성기
 * 시드(Seed) 값이 같으면 언제, 어디서(서버/클라이언트) 실행하든 항상 동일한 소수를 반환합니다.
 */
function seededRandom(seed: number): number {
    const a = 1664525;
    const c = 1013904223;
    const m = 4294967296; // 2^32

    // 첫 번째 난수 산출
    let state = (a * seed + c) % m;
    return state / m; // 0 이상 1 미만의 실수 반환
}

/**
 * 오늘의 명언 (Seeded Random 추출)
 * - 날짜 기반 시드를 사용하여, 오늘 하루 동안은 새로고침을 해도 모든 기기에서 100% 동일한 명언이 렌더링됩니다.
 */
export function getTodayQuote(monthlyQuotes: Quote[]): Quote {
    if (!monthlyQuotes || monthlyQuotes.length === 0) {
        throw new Error("월별 명언 데이터가 비어있습니다.");
    }

    const todayStr = getKSTDateString(); // ex) "2026-02-24"
    const seed = generateSeedFromDate(todayStr); // ex) 124892...
    const randomValue = seededRandom(seed); // ex) 0.831...

    // 월별 풀(100개) 안에서 고정된 랜덤 인덱스 획득
    const index = Math.floor(randomValue * monthlyQuotes.length);

    return monthlyQuotes[index];
}

/**
 * 랜덤 명언 (버튼 클릭 시 완전 무작위 추출)
 * - 사용자가 "다른 문장 만나기" 버튼을 누를 때는 완전 무작위의 명언을 제공합니다.
 */
export function getRandomQuote(monthlyQuotes: Quote[]): Quote {
    if (!monthlyQuotes || monthlyQuotes.length === 0) {
        throw new Error("월별 명언 데이터가 비어있습니다.");
    }
    const randomIndex = Math.floor(Math.random() * monthlyQuotes.length);
    return monthlyQuotes[randomIndex];
}
