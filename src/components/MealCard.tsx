/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sunrise, Sun, Moon, Info, ShieldAlert, ChevronDown, ChevronUp, Utensils, Award } from "lucide-react";
import { Meal, ALLERGENS } from "../types";
import { AIDietitian } from "./AIDietitian";

interface MealCardProps {
  mealType: "조식" | "중식" | "석식";
  meal: Meal | null;
  schoolName: string;
  dateStr: string;
  selectedAllergenIds: number[];
}

export function MealCard({
  mealType,
  meal,
  schoolName,
  dateStr,
  selectedAllergenIds,
}: MealCardProps) {
  const [showOrigin, setShowOrigin] = useState(false);
  const [showNutrition, setShowNutrition] = useState(false);

  // Pick Icon & Color scheme for meal types
  const typeMeta = {
    조식: {
      icon: <Sunrise className="w-5 h-5" />,
      color: "from-sky-400 to-sky-500",
      bgLight: "bg-sky-50/50",
      border: "border-sky-100",
      badge: "bg-sky-100 text-sky-800",
    },
    중식: {
      icon: <Sun className="w-5 h-5" />,
      color: "from-amber-400 to-amber-500",
      bgLight: "bg-amber-50/50",
      border: "border-amber-100",
      badge: "bg-amber-100 text-amber-800",
    },
    석식: {
      icon: <Moon className="w-5 h-5" />,
      color: "from-indigo-400 to-indigo-500",
      bgLight: "bg-indigo-50/50",
      border: "border-indigo-100",
      badge: "bg-indigo-100 text-indigo-800",
    },
  }[mealType];

  // Map allergen ids to standard labels/emojis
  const getAllergenDetails = (ids: number[]) => {
    return ids
      .map((id) => ALLERGENS.find((a) => a.id === id))
      .filter((a): a is typeof ALLERGENS[number] => !!a);
  };

  return (
    <div className={`bg-white rounded-2xl border ${typeMeta.border} shadow-sm overflow-hidden flex flex-col`}>
      {/* Meal Header */}
      <div className={`bg-gradient-to-r ${typeMeta.color} px-5 py-4 text-white flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          {typeMeta.icon}
          <h3 className="text-base font-extrabold tracking-wide">{mealType}</h3>
        </div>
        {meal ? (
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-bold font-mono">
            🔥 {meal.calInfo}
          </span>
        ) : (
          <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-semibold">
            식단 없음
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex flex-col flex-1 gap-4">
        {meal ? (
          <>
            {/* Dish List */}
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest text-left block">
                오늘의 급식 메뉴 ({meal.parsedDishes.length})
              </span>
              <div className="flex flex-col gap-2 mt-1">
                {meal.parsedDishes.map((dish, idx) => {
                  // Check if this dish contains any of the selected allergens
                  const matchedAllergens = dish.allergens.filter((id) =>
                    selectedAllergenIds.includes(id)
                  );
                  const isAllergenWarning = matchedAllergens.length > 0;
                  const allAllergens = getAllergenDetails(dish.allergens);
                  const matchedDetails = getAllergenDetails(matchedAllergens);

                  return (
                    <div
                      key={idx}
                      id={`dish-${mealType}-${idx}`}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl transition-all border ${
                        isAllergenWarning
                          ? "bg-rose-50/50 border-rose-200 shadow-sm"
                          : "bg-stone-50/50 border-stone-100 hover:bg-stone-50 hover:border-stone-200"
                      }`}
                    >
                      {/* Name and Warning Flag */}
                      <div className="flex items-center gap-2 min-w-0 text-left">
                        {isAllergenWarning && (
                          <div className="p-1 bg-rose-500 text-white rounded-md flex-shrink-0 animate-bounce">
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <span
                          className={`text-sm font-bold ${
                            isAllergenWarning ? "text-rose-900" : "text-stone-800"
                          }`}
                        >
                          {dish.name}
                        </span>
                      </div>

                      {/* Allergens Trigger Tag */}
                      {dish.allergens.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-2 sm:mt-0 flex-wrap justify-start sm:justify-end">
                          {isAllergenWarning ? (
                            <span className="text-[10px] bg-rose-100 text-rose-800 border border-rose-200 px-1.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                              {matchedDetails.map((a) => a.emoji).join(" ")} 경고
                            </span>
                          ) : (
                            <span
                              className="text-[10px] bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded-full font-semibold font-mono"
                              title={allAllergens.map((a) => a.name).join(", ")}
                            >
                              알레르기: {dish.allergens.join(".")}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Origin & Nutrition Toggles */}
            <div className="flex flex-col gap-2 border-t border-stone-100 pt-3 mt-1">
              {/* Origin Information */}
              {meal.orplcInfo && (
                <div className="border border-stone-100 rounded-xl overflow-hidden">
                  <button
                    id={`btn-toggle-origin-${mealType}`}
                    onClick={() => setShowOrigin(!showOrigin)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-stone-600 bg-stone-50/50 hover:bg-stone-50"
                  >
                    <span className="flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-stone-400" />
                      원산지 정보
                    </span>
                    {showOrigin ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showOrigin && (
                    <div className="px-3.5 py-2.5 bg-white border-t border-stone-100 text-left text-[11px] text-stone-500 leading-relaxed max-h-[140px] overflow-y-auto"
                      dangerouslySetInnerHTML={{ __html: meal.orplcInfo }}
                    />
                  )}
                </div>
              )}

              {/* Nutrition Information */}
              {meal.ntrInfo && (
                <div className="border border-stone-100 rounded-xl overflow-hidden">
                  <button
                    id={`btn-toggle-nutrition-${mealType}`}
                    onClick={() => setShowNutrition(!showNutrition)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-stone-600 bg-stone-50/50 hover:bg-stone-50"
                  >
                    <span className="flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-stone-400" />
                      영양 정보 상세
                    </span>
                    {showNutrition ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {showNutrition && (
                    <div className="px-3.5 py-2.5 bg-white border-t border-stone-100 text-left text-[11px] text-stone-500 leading-relaxed max-h-[140px] overflow-y-auto"
                      dangerouslySetInnerHTML={{ __html: meal.ntrInfo }}
                    />
                  )}
                </div>
              )}
            </div>

            {/* AI analysis Section */}
            <AIDietitian
              schoolName={schoolName}
              dateStr={dateStr}
              mealType={mealType}
              dishes={meal.parsedDishes}
              calories={meal.calInfo}
              ntrInfo={meal.ntrInfo}
            />
          </>
        ) : (
          <div className="py-12 text-center flex flex-col items-center justify-center gap-3 border border-dashed border-stone-200 rounded-xl bg-stone-50/50 my-auto">
            <Utensils className="w-8 h-8 text-stone-300" />
            <div className="flex flex-col gap-1">
              <p className="text-xs font-bold text-stone-600">등록된 급식 식단이 없습니다.</p>
              <p className="text-[11px] text-stone-400">주말이나 방학 기간이거나 정보가 아직 업로드되지 않았을 수 있습니다.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
