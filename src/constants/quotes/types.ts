export interface Quote {
    id: string;
    text: string; // 통찰을 주는 짧은 문장
    author: string; // 저자명
    translation: string; // 원문, 직역, 또는 음독
    meaning: string; // 사자성어나 핵심 키워드의 뜻
    commentary: string; // 10초 사색을 이끄는 감성적 해설
    category: string; // 테마 분류
}
