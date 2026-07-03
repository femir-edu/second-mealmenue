/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface School {
  atptOfcdcScCode: string; // 시도교육청코드
  atptOfcdcScNm: string;   // 시도교육청명
  sdSchulCode: string;     // 표준학교코드
  schulNm: string;         // 학교명
  engSchulNm?: string;     // 영문학교명
  schulKndScNm: string;    // 학교종류명 (고등학교, 중학교, 초등학교 등)
  lctnScNm: string;        // 소재지명
  orgRdnma: string;        // 도로명주소
}

export interface MealItem {
  name: string;
  allergens: number[]; // List of allergen numbers, e.g. [1, 5, 6]
}

export interface Meal {
  mlsvYmd: string;         // 급식일자 (YYYYMMDD)
  mmealScCode: string;     // 식사코드 (1: 조식, 2: 중식, 3: 석식)
  mmealScNm: string;       // 식사명 (조식, 중식, 석식)
  ddishNm: string;         // 급식메뉴 (HTML/Text)
  parsedDishes: MealItem[]; // Parsed list of dishes and their allergens
  calInfo: string;         // 칼로리 (e.g. "753.5 Kcal")
  orplcInfo?: string;      // 원산지 정보
  ntrInfo?: string;        // 영양 정보
}

export interface AllergenInfo {
  id: number;
  name: string;
  emoji: string;
}

export const ALLERGENS: AllergenInfo[] = [
  { id: 1, name: "난류", emoji: "🥚" },
  { id: 2, name: "우유", emoji: "🥛" },
  { id: 3, name: "메밀", emoji: "🌾" },
  { id: 4, name: "땅콩", emoji: "🥜" },
  { id: 5, name: "대두", emoji: "🫘" },
  { id: 6, name: "밀", emoji: "🍞" },
  { id: 7, name: "고등어", emoji: "🐟" },
  { id: 8, name: "게", emoji: "🦀" },
  { id: 9, name: "새우", emoji: "🦐" },
  { id: 10, name: "돼지고기", emoji: "🐷" },
  { id: 11, name: "복숭아", emoji: "🍑" },
  { id: 12, name: "토마토", emoji: "🍅" },
  { id: 13, name: "아황산류", emoji: "🧪" },
  { id: 14, name: "호두", emoji: "🌰" },
  { id: 15, name: "닭고기", emoji: "🐔" },
  { id: 16, name: "쇠고기", emoji: "🐮" },
  { id: 17, name: "오징어", emoji: "🦑" },
  { id: 18, name: "조개류", emoji: "🦪" },
  { id: 19, name: "잣", emoji: "🌲" },
];

export interface AIDietitianAnalysis {
  summary: string;       // Overall summary
  nutritionScore: number; // 1-10 rating
  strengths: string[];   // Good parts of the diet
  tips: string[];        // Recommendations / combinations
  funFact: string;       // A fun food trivia
}
