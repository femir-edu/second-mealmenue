/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Utensils, Sparkles, ShieldAlert, Loader2, Award, CalendarDays, TrendingUp, AlertCircle, RefreshCw } from "lucide-react";
import { School, Meal } from "./types";
import { SchoolSearch } from "./components/SchoolSearch";
import { WeeklyCalendar } from "./components/WeeklyCalendar";
import { AllergenFilter } from "./components/AllergenFilter";
import { MealCard } from "./components/MealCard";
import schoolMealLogo from "./assets/images/school_meal_logo_1783056518901.jpg";

// Helper to format Date to YYYYMMDD string
function formatDateToYMD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

// Helper to get start and end dates of the week (Monday to Sunday)
function getStartAndEndOfWeek(date: Date) {
  const current = new Date(date);
  const day = current.getDay();
  // 0: Sunday, 1: Monday, ..., 6: Saturday
  const mondayOffset = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(current);
  monday.setDate(current.getDate() + mondayOffset);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  return { monday, sunday };
}

export default function App() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentSchool, setCurrentSchool] = useState<School | null>(null);
  const [weeklyMeals, setWeeklyMeals] = useState<Meal[]>([]);
  const [selectedAllergenIds, setSelectedAllergenIds] = useState<number[]>([]);
  const [activeMobileTab, setActiveMobileTab] = useState<"전체" | "조식" | "중식" | "석식">("전체");
  
  const [isLoadingMeals, setIsLoadingMeals] = useState(false);
  const [mealsError, setMealsError] = useState("");

  // Determine the current week's range based on selectedDate
  const { monday, sunday } = useMemo(() => getStartAndEndOfWeek(selectedDate), [selectedDate]);

  const startYmd = useMemo(() => formatDateToYMD(monday), [monday]);
  const endYmd = useMemo(() => formatDateToYMD(sunday), [sunday]);
  const activeYmd = useMemo(() => formatDateToYMD(selectedDate), [selectedDate]);

  // Fetch meals for the selected week whenever school or the week changes
  const fetchWeeklyMeals = useCallback(async (school: School, startY: string, endY: string) => {
    setIsLoadingMeals(true);
    setMealsError("");
    try {
      const url = `/api/meals?officeCode=${school.atptOfcdcScCode}&schoolCode=${school.sdSchulCode}&startDate=${startY}&endDate=${endY}`;
      const res = await fetch(url);
      const data = await res.json();
      
      if (res.ok) {
        setWeeklyMeals(data.meals || []);
        if (data.meals?.length === 0 && data.message) {
          // It's a normal empty case, e.g. "해당하는 데이터가 없습니다."
          // We don't throw an error, we just display empty cards
        }
      } else {
        setMealsError(data.error || "급식 정보를 가져오는 도중 오류가 발생했습니다.");
      }
    } catch (err) {
      setMealsError("급식 서버와 연결할 수 없습니다. 연결 상태를 확인해주세요.");
    } finally {
      setIsLoadingMeals(false);
    }
  }, []);

  // Sync selection to parent state
  const handleSelectSchool = useCallback((school: School) => {
    setCurrentSchool(school);
    localStorage.setItem("default_school", JSON.stringify(school));
  }, []);

  // Fetch meals on change of school or week
  useEffect(() => {
    if (currentSchool) {
      fetchWeeklyMeals(currentSchool, startYmd, endYmd);
    } else {
      // Try to load default school from localStorage
      const saved = localStorage.getItem("default_school");
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as School;
          setCurrentSchool(parsed);
        } catch (e) {
          console.error("Error parsing default school", e);
        }
      }
    }
  }, [currentSchool, startYmd, endYmd, fetchWeeklyMeals]);

  // Filter weekly meals to get specific meal types for the selected day
  const mealsForToday = useMemo(() => {
    return weeklyMeals.filter((meal) => meal.mlsvYmd === activeYmd);
  }, [weeklyMeals, activeYmd]);

  const breakfast = useMemo(() => {
    return mealsForToday.find((m) => m.mmealScCode === "1" || m.mmealScNm === "조식") || null;
  }, [mealsForToday]);

  const lunch = useMemo(() => {
    return mealsForToday.find((m) => m.mmealScCode === "2" || m.mmealScNm === "중식") || null;
  }, [mealsForToday]);

  const dinner = useMemo(() => {
    return mealsForToday.find((m) => m.mmealScCode === "3" || m.mmealScNm === "석식") || null;
  }, [mealsForToday]);

  // Count total dishes with allergen warnings today
  const allergenWarningCount = useMemo(() => {
    if (selectedAllergenIds.length === 0) return 0;
    let count = 0;
    mealsForToday.forEach((meal) => {
      meal.parsedDishes.forEach((dish) => {
        const hasWarning = dish.allergens.some((id) => selectedAllergenIds.includes(id));
        if (hasWarning) count++;
      });
    });
    return count;
  }, [mealsForToday, selectedAllergenIds]);

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-800 font-sans selection:bg-amber-100 selection:text-amber-900 pb-12">
      {/* Top Stylish Header */}
      <header className="bg-white border-b border-stone-100 sticky top-0 z-40 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-md shadow-amber-100 flex-shrink-0 border border-amber-200">
              <img src={schoolMealLogo} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="text-left">
              <h1 className="text-lg sm:text-xl font-black text-stone-900 flex items-center gap-1.5 tracking-tight">
                우리학교 급식 식단표
                <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                  경남 초등학교
                </span>
              </h1>
              <p className="text-xs text-stone-500 font-medium">나이스 실시간 급식 조회 및 AI 영양 진단 플래너</p>
            </div>
          </div>

          {/* Quick info bar */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
              📍 경상남도 초등학교 전용
            </span>
            {currentSchool && (
              <div className="flex items-center gap-2 bg-stone-50 border border-stone-200/60 px-3 py-1 rounded-xl text-xs font-semibold text-stone-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>{currentSchool.schulNm} 조회 중</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Area (Left 4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <SchoolSearch
              currentSchool={currentSchool}
              onSelectSchool={handleSelectSchool}
            />

            <AllergenFilter
              selectedAllergenIds={selectedAllergenIds}
              onChangeAllergenIds={setSelectedAllergenIds}
            />

            {/* Application Info / Guide Box */}
            <div className="bg-gradient-to-br from-stone-900 to-stone-800 text-stone-100 p-5 rounded-2xl border border-stone-700 shadow-xl flex flex-col gap-3 text-left">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h4 className="text-xs font-extrabold text-amber-400 tracking-widest uppercase">급식 돋보기 활용팁</h4>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">
                급식 메뉴 옆의 숫자는 식약처에서 지정한 알레르기 유발 물질 번호입니다. 
                <b className="text-white"> [알레르기 안심 필터]</b>에 본인의 알레르기 유발 성분을 체크해두시면, 
                해당 음식이 나왔을 때 자동으로 경고 마크가 깜빡거리며 안내해줍니다.
              </p>
              <div className="border-t border-stone-800 pt-3 mt-1 flex items-center justify-between text-[11px] text-stone-400">
                <span>데이터 제공 : 교육부 NEIS 포털</span>
                <span>AI 분석 : Google Gemini</span>
              </div>
            </div>
          </div>

          {/* Core Meals Panel (Right 8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Weekly Calendar Controls */}
            <WeeklyCalendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {/* Notification and Quick Status Cards */}
            {selectedAllergenIds.length > 0 && allergenWarningCount > 0 && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3.5 rounded-2xl flex items-center gap-3 text-left animate-pulse">
                <ShieldAlert className="w-5 h-5 text-rose-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-extrabold">조심하세요! 알레르기 주의보</p>
                  <p className="text-[11px] text-rose-600 mt-0.5">
                    오늘 식단에 지정하신 알레르기 유발 식품이 들어간 메뉴가 <span className="font-extrabold text-rose-800">{allergenWarningCount}개</span> 감지되었습니다.
                  </p>
                </div>
              </div>
            )}

            {/* Meals Display Section */}
            {!currentSchool ? (
              <div className="text-center py-20 px-4 border-2 border-dashed border-stone-200 bg-white rounded-3xl flex flex-col items-center justify-center gap-4">
                <div className="p-4 bg-amber-50 rounded-2xl text-amber-500">
                  <Utensils className="w-10 h-10" />
                </div>
                <div className="flex flex-col gap-1.5 max-w-sm">
                  <h3 className="text-base font-extrabold text-stone-800">등록된 학교가 없습니다</h3>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    왼쪽의 학교 설정 메뉴에서 다니고 있거나 확인하고 싶은 우리 학교 이름을 검색하고 클릭해주세요!
                  </p>
                </div>
              </div>
            ) : isLoadingMeals ? (
              <div className="text-center py-24 flex flex-col items-center justify-center gap-4 bg-white border border-stone-100 rounded-3xl shadow-sm">
                <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-bold text-stone-700">나이스 급식 데이터 로딩 중...</p>
                  <p className="text-xs text-stone-400">전국 교육청 데이터베이스에서 실시간으로 조회하고 있습니다.</p>
                </div>
              </div>
            ) : mealsError ? (
              <div className="text-center py-16 px-4 bg-rose-50 border border-rose-100 rounded-3xl flex flex-col items-center justify-center gap-3">
                <AlertCircle className="w-8 h-8 text-rose-500" />
                <div className="flex flex-col gap-1.5">
                  <p className="text-sm font-bold text-rose-800">급식 데이터를 조회할 수 없습니다</p>
                  <p className="text-xs text-rose-600 max-w-md">{mealsError}</p>
                </div>
                <button
                  id="btn-retry-meals-fetch"
                  onClick={() => fetchWeeklyMeals(currentSchool, startYmd, endYmd)}
                  className="mt-2 px-4 py-1.5 bg-rose-100 text-rose-800 hover:bg-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> 다시 시도
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                
                {/* Stats Header Bar */}
                <div className="flex items-center justify-between text-left border-b border-stone-200 pb-3">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4.5 h-4.5 text-stone-400" />
                    <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">
                      급식 식단표 목록
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    {weeklyMeals.length > 0 ? "실시간 연동 완료" : "급식 등록 대기"}
                  </span>
                </div>

                {/* Smartphone Tab Bar (only visible on mobile) */}
                <div className="flex md:hidden bg-stone-100 p-1 rounded-xl gap-1 border border-stone-200/50">
                  {(["전체", "조식", "중식", "석식"] as const).map((tab) => {
                    const isTabActive = activeMobileTab === tab;
                    return (
                      <button
                        key={tab}
                        id={`mobile-tab-${tab}`}
                        onClick={() => setActiveMobileTab(tab)}
                        className={`flex-1 text-center py-2 text-xs font-extrabold rounded-lg transition-all ${
                          isTabActive
                            ? "bg-amber-500 text-white shadow-sm ring-1 ring-amber-400/50"
                            : "text-stone-500 hover:bg-stone-50"
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {/* Grid of Meal Cards: Breakfast, Lunch, Dinner */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* 조식 Card */}
                  {(activeMobileTab === "전체" || activeMobileTab === "조식") && (
                    <MealCard
                      mealType="조식"
                      meal={breakfast}
                      schoolName={currentSchool.schulNm}
                      dateStr={selectedDate.toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}
                      selectedAllergenIds={selectedAllergenIds}
                    />
                  )}

                  {/* 중식 Card */}
                  {(activeMobileTab === "전체" || activeMobileTab === "중식") && (
                    <MealCard
                      mealType="중식"
                      meal={lunch}
                      schoolName={currentSchool.schulNm}
                      dateStr={selectedDate.toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}
                      selectedAllergenIds={selectedAllergenIds}
                    />
                  )}

                  {/* 석식 Card */}
                  {(activeMobileTab === "전체" || activeMobileTab === "석식") && (
                    <MealCard
                      mealType="석식"
                      meal={dinner}
                      schoolName={currentSchool.schulNm}
                      dateStr={selectedDate.toLocaleDateString("ko-KR", { month: "long", day: "numeric" })}
                      selectedAllergenIds={selectedAllergenIds}
                    />
                  )}
                </div>

              </div>
            )}

          </div>

        </div>
      </main>

      {/* Modern High-contrast Footer */}
      <footer className="mt-16 border-t border-stone-200/60 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-stone-400 text-xs">
        <p className="font-medium">© 2026 우리학교 급식 식단표. All rights reserved.</p>
        <p className="flex items-center gap-1 font-mono">
          Powered by <span className="text-stone-600 font-bold">NEIS API</span> & <span className="text-amber-500 font-bold">Gemini AI</span>
        </p>
      </footer>
    </div>
  );
}
