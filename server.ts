/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client safely
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

/**
 * Parses raw meal dish name (e.g., "안동찜닭 (5.6.15)<br/>보리밥")
 * and extracts allergy codes into a clean structure.
 */
function parseMealDishes(rawDdish: string) {
  if (!rawDdish) return [];
  
  // Split by HTML line breaks or newlines
  const items = rawDdish.split(/<br\s*\/?>|\n/i);
  
  return items
    .map((item) => {
      const trimmed = item.trim();
      if (!trimmed) return null;
      
      // Match allergen list like (1.2.5.6.15)
      const allergenRegex = /\s*\(?([\d.]+)\)?$/;
      const match = trimmed.match(allergenRegex);
      
      let name = trimmed;
      let allergens: number[] = [];
      
      if (match) {
        // Remove allergen string from the name
        name = trimmed.replace(allergenRegex, "").trim();
        // Parse numbers: "5.6.15" -> [5, 6, 15]
        allergens = match[1]
          .split(".")
          .map((n) => parseInt(n, 10))
          .filter((n) => !isNaN(n));
      }
      
      // Clean up any remaining parentheses/dots in name if present
      name = name.replace(/^[.\s]+|[.\s]+$/g, "");
      
      return { name, allergens };
    })
    .filter((item): item is { name: string; allergens: number[] } => item !== null && item.name.length > 0);
}

// 1. School Search Proxy Endpoint
app.get("/api/school", async (req: Request, res: Response) => {
  const { name } = req.query;
  if (!name || typeof name !== "string") {
    res.status(400).json({ error: "school name parameter is required" });
    return;
  }

  try {
    const neisKey = process.env.NEIS_API_KEY;
    const url = new URL("https://open.neis.go.kr/hub/schoolInfo");
    url.searchParams.append("Type", "json");
    url.searchParams.append("pIndex", "1");
    url.searchParams.append("pSize", "100"); // Use larger pSize to get more matches to filter
    url.searchParams.append("SCHUL_NM", name);
    // Force search to Gyeongsangnam-do Office of Education (경남: S10)
    url.searchParams.append("ATPT_OFCDC_SC_CODE", "S10");
    if (neisKey) {
      url.searchParams.append("KEY", neisKey);
    }

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!data.schoolInfo) {
      const resultMsg = data.RESULT?.MESSAGE || "경남 지역에서 일치하는 초등학교를 찾을 수 없습니다.";
      res.json({ schools: [], message: resultMsg });
      return;
    }

    const rows = data.schoolInfo[1].row;
    // Filter strictly for elementary schools ("초등학교") in Gyeongnam region
    const filteredRows = rows.filter((row: any) => 
      row.SCHUL_KND_SC_NM && row.SCHUL_KND_SC_NM.includes("초등학교")
    );

    const schools = filteredRows.map((row: any) => ({
      atptOfcdcScCode: row.ATPT_OFCDC_SC_CODE,
      atptOfcdcScNm: row.ATPT_OFCDC_SC_NM,
      sdSchulCode: row.SD_SCHUL_CODE,
      schulNm: row.SCHUL_NM,
      engSchulNm: row.ENG_SCHUL_NM,
      schulKndScNm: row.SCHUL_KND_SC_NM,
      lctnScNm: row.LCTN_SC_NM,
      orgRdnma: row.ORG_RDNMA,
    }));

    if (schools.length === 0) {
      res.json({ schools: [], message: "검색된 결과 중 '경남 초등학교'에 해당하는 학교가 없습니다." });
      return;
    }

    res.json({ schools });
  } catch (error: any) {
    console.error("Error fetching school from NEIS:", error);
    res.status(500).json({ error: "Failed to search school information", details: error.message });
  }
});

// 2. School Meals Proxy Endpoint (supporting ranges)
app.get("/api/meals", async (req: Request, res: Response) => {
  const { officeCode, schoolCode, startDate, endDate } = req.query;
  
  if (!officeCode || !schoolCode || !startDate || !endDate) {
    res.status(400).json({ error: "officeCode, schoolCode, startDate, and endDate are required" });
    return;
  }

  try {
    const neisKey = process.env.NEIS_API_KEY;
    const url = new URL("https://open.neis.go.kr/hub/mealServiceDietInfo");
    url.searchParams.append("Type", "json");
    url.searchParams.append("pIndex", "1");
    url.searchParams.append("pSize", "100");
    url.searchParams.append("ATPT_OFCDC_SC_CODE", officeCode as string);
    url.searchParams.append("SD_SCHUL_CODE", schoolCode as string);
    url.searchParams.append("MLSV_FROM_YMD", startDate as string);
    url.searchParams.append("MLSV_TO_YMD", endDate as string);
    if (neisKey) {
      url.searchParams.append("KEY", neisKey);
    }

    const response = await fetch(url.toString());
    const data = await response.json();

    if (!data.mealServiceDietInfo) {
      const resultMsg = data.RESULT?.MESSAGE || "급식 정보를 찾을 수 없습니다.";
      res.json({ meals: [], message: resultMsg });
      return;
    }

    const rows = data.mealServiceDietInfo[1].row;
    const meals = rows.map((row: any) => ({
      mlsvYmd: row.MLSV_YMD,
      mmealScCode: row.MMEAL_SC_CODE,
      mmealScNm: row.MMEAL_SC_NM,
      ddishNm: row.DDISH_NM,
      parsedDishes: parseMealDishes(row.DDISH_NM),
      calInfo: row.CAL_INFO,
      orplcInfo: row.ORPLC_INFO,
      ntrInfo: row.NTR_INFO,
    }));

    res.json({ meals });
  } catch (error: any) {
    console.error("Error fetching meals from NEIS:", error);
    res.status(500).json({ error: "Failed to fetch meal service information", details: error.message });
  }
});

// 3. AI Dietitian Analysis via Gemini API
app.post("/api/ai-analyze", async (req: Request, res: Response) => {
  const { schoolName, date, mealType, dishes, calories, ntrInfo } = req.body;

  if (!dishes || !Array.isArray(dishes) || dishes.length === 0) {
    res.status(400).json({ error: "dishes list is required for analysis" });
    return;
  }

  if (!ai) {
    res.status(503).json({ 
      error: "Gemini API key is not configured on the server. Please verify your secrets.",
      isConfigured: false
    });
    return;
  }

  try {
    const dishNames = dishes.map((d: any) => d.name).join(", ");
    const prompt = `
당신은 한국 학교의 친절하고 전문적인 스타 영양사(Dietitian) AI입니다.
다음 학교 급식 식단을 꼼꼼히 분석하여 학생들에게 유익하고 즐거운 영양 가이드를 제공해주세요.

[분석 대상 급식 정보]
- 학교명: ${schoolName || "학교 정보 없음"}
- 날짜: ${date || "날짜 정보 없음"}
- 구분: ${mealType || "식단"}
- 메뉴 리스트: ${dishNames}
- 칼로리: ${calories || "정보 없음"}
- 영양소 정보: ${ntrInfo || "정보 없음"}

학생들의 눈높이에 맞추어 친절하고 통통 튀는 어조로 답변하고, 다음 형식의 JSON 객체로만 응답해주세요. 
Markdown 코드 블록 기호는 절대 사용하지 말고, 순수한 JSON 스트링만 보내야 합니다.

[JSON Schema 형태]
{
  "summary": "식단에 대한 친절한 종합 평가와 기대 효과 설명 (2~3문장)",
  "nutritionScore": 10점 만점 기준의 영양 점수 (1에서 10 사이의 숫자 정수),
  "strengths": ["식단의 훌륭한 영양적 강점이나 균형 잡힌 구성 요소 1", "강점 2", "강점 3"],
  "tips": ["함께 마시거나 하교 후 먹으면 좋은 간식 추천", "영양 흡수를 돕는 팁이나 가벼운 잔반 제로 격려 메시지"],
  "funFact": "메뉴 중 주요 식재료에 얽힌 흥미롭거나 유익한 푸드 상식/잡학 사전 1개"
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            nutritionScore: { type: Type.INTEGER },
            strengths: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            tips: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            funFact: { type: Type.STRING },
          },
          required: ["summary", "nutritionScore", "strengths", "tips", "funFact"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from Gemini");
    }

    const parsedResponse = JSON.parse(text.trim());
    res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini API error during meal analysis:", error);
    res.status(500).json({ error: "AI 분석 실행 중 오류가 발생했습니다.", details: error.message });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In dev, use Vite dev server middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in development mode.");
  } else {
    // In production, serve built static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files in production mode.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
