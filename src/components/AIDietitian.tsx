/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Sparkles, Brain, Trophy, AlertTriangle, Lightbulb, ChefHat, RefreshCw } from "lucide-react";
import { AIDietitianAnalysis, MealItem } from "../types";

interface AIDietitianProps {
  schoolName: string;
  dateStr: string;
  mealType: string;
  dishes: MealItem[];
  calories: string;
  ntrInfo?: string;
}

const LOADING_MESSAGES = [
  "🍳 오늘의 식재료 궁합을 분석하는 중...",
  "🥗 영양 균형 밸런스 점수를 계산하는 중...",
  "💡 급식에 얽힌 흥미로운 푸드 상식을 검색하는 중...",
  "✍️ 맛있는 식단 총평을 정성껏 작성하는 중...",
  "🌟 맞춤 건강 추천 팁을 꿀조합하는 중...",
];

export function AIDietitian({
  schoolName,
  dateStr,
  mealType,
  dishes,
  calories,
  ntrInfo,
}: AIDietitianProps) {
  const [analysis, setAnalysis] = useState<AIDietitianAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  // Cycle through loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Reset analysis if dishes change (new date, new school, etc.)
  useEffect(() => {
    setAnalysis(null);
    setError("");
  }, [schoolName, dateStr, mealType, dishes]);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError("");
    setLoadingMsgIdx(0);
    
    try {
      const response = await fetch("/api/ai-analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          schoolName,
          date: dateStr,
          mealType,
          dishes,
          calories,
          ntrInfo,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setAnalysis(data);
      } else {
        setError(data.error || "AI 식단 분석을 가져오는 중 오류가 발생했습니다.");
      }
    } catch (err: any) {
      setError("AI 영양사와 통신할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return { text: "text-emerald-500", bg: "bg-emerald-50 border-emerald-200", stroke: "text-emerald-500" };
    if (score >= 5) return { text: "text-amber-500", bg: "bg-amber-50 border-amber-200", stroke: "text-amber-500" };
    return { text: "text-rose-500", bg: "bg-rose-50 border-rose-200", stroke: "text-rose-500" };
  };

  const scoreMeta = analysis ? getScoreColor(analysis.nutritionScore) : null;

  return (
    <div className="bg-stone-50 rounded-2xl border border-stone-200/60 p-5 mt-4 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-amber-500" />
          <h4 className="text-sm font-extrabold text-stone-700 tracking-wide uppercase">AI 급식 돋보기</h4>
        </div>
        <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
          <Sparkles className="w-3 h-3" /> Gemini 3.5 AI
        </span>
      </div>

      {!analysis && !isLoading && (
        <div className="text-center py-6 px-4 bg-white border border-stone-200 rounded-xl flex flex-col items-center gap-3">
          <ChefHat className="w-8 h-8 text-stone-300" />
          <div className="flex flex-col gap-1">
            <p className="text-xs font-bold text-stone-600">이 식단은 영양학적으로 어떨까요?</p>
            <p className="text-[11px] text-stone-400">식자재의 궁합, 영양 밸런스, 건강 가이드를 분석해 드립니다.</p>
          </div>
          <button
            id="btn-trigger-ai-analysis"
            onClick={handleAnalyze}
            className="mt-1 flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-100 hover:shadow-lg transition-all"
          >
            🤖 AI 영양사 분석 받기
          </button>
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="py-8 text-center flex flex-col items-center justify-center gap-4 bg-white border border-stone-100 rounded-xl shadow-inner">
          <div className="relative">
            <div className="w-12 h-12 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin" />
            <Brain className="w-5 h-5 text-amber-500 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="flex flex-col gap-1 px-4">
            <p className="text-xs font-bold text-stone-700 transition-all duration-300">
              {LOADING_MESSAGES[loadingMsgIdx]}
            </p>
            <p className="text-[10px] text-stone-400">잠시만 기다려주세요 (약 3~5초 소요)</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-rose-800">
          <AlertTriangle className="w-4.5 h-4.5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div className="text-left">
            <p className="text-xs font-bold">분석에 실패했습니다</p>
            <p className="text-[11px] text-rose-600 mt-1">{error}</p>
            <button
              id="btn-retry-ai"
              onClick={handleAnalyze}
              className="mt-2 text-xs font-extrabold text-rose-800 underline flex items-center gap-1 hover:text-rose-950"
            >
              <RefreshCw className="w-3 h-3" /> 다시 시도
            </button>
          </div>
        </div>
      )}

      {/* Results Display */}
      {analysis && scoreMeta && (
        <div className="flex flex-col gap-4">
          {/* Summary and Score card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-stone-200/60 shadow-sm">
            {/* Score circle */}
            <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-stone-100 pb-3 md:pb-0 md:pr-4">
              <div className={`relative w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center ${scoreMeta.bg}`}>
                <span className="text-[10px] font-bold text-stone-400 block uppercase">NUTRITION</span>
                <span className="text-2xl font-extrabold font-mono tracking-tight text-stone-800">{analysis.nutritionScore}</span>
                <span className="text-[10px] font-bold text-stone-400 block">/ 10</span>
              </div>
              <span className="text-xs font-bold text-stone-600 mt-2 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-500" /> 식단 평가 점수
              </span>
            </div>

            {/* AI Summary */}
            <div className="md:col-span-3 flex flex-col justify-center text-left">
              <span className="text-[10px] font-bold text-amber-600 tracking-widest uppercase block mb-1">AI DIETITIAN COMMENT</span>
              <p className="text-xs font-medium text-stone-700 leading-relaxed">
                {analysis.summary}
              </p>
            </div>
          </div>

          {/* Strengths & Tips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="bg-white p-4 rounded-xl border border-stone-200/60 flex flex-col gap-2.5 text-left shadow-sm">
              <h5 className="text-xs font-extrabold text-emerald-600 flex items-center gap-1.5 border-b border-emerald-50 pb-1.5 uppercase tracking-wide">
                <Trophy className="w-4.5 h-4.5" /> 식단의 영양 강점
              </h5>
              <ul className="flex flex-col gap-1.5">
                {analysis.strengths.map((s, idx) => (
                  <li key={idx} className="text-xs font-semibold text-stone-600 flex items-start gap-1.5 leading-snug">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tips */}
            <div className="bg-white p-4 rounded-xl border border-stone-200/60 flex flex-col gap-2.5 text-left shadow-sm">
              <h5 className="text-xs font-extrabold text-amber-600 flex items-center gap-1.5 border-b border-amber-50 pb-1.5 uppercase tracking-wide">
                <Lightbulb className="w-4.5 h-4.5" /> 꿀조합 & 식사 가이드
              </h5>
              <ul className="flex flex-col gap-1.5">
                {analysis.tips.map((t, idx) => (
                  <li key={idx} className="text-xs font-medium text-stone-600 flex items-start gap-1.5 leading-snug">
                    <span className="text-amber-500 mt-0.5">💡</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fun Fact */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50/50 p-4 rounded-xl border border-amber-100 flex items-start gap-3 text-left">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-700 flex-shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-amber-700 tracking-wider uppercase block">재미있는 푸드 상식 잡학사전</span>
              <p className="text-xs text-stone-700 font-medium leading-relaxed mt-1">
                {analysis.funFact}
              </p>
            </div>
          </div>

          {/* Re-analyze Button */}
          <div className="flex justify-end mt-1">
            <button
              id="btn-re-analyze-ai"
              onClick={handleAnalyze}
              className="text-xs font-bold text-stone-400 hover:text-amber-600 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> 분석 다시받기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
