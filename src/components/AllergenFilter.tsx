/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShieldAlert, ChevronDown, ChevronUp, Check, RefreshCw } from "lucide-react";
import { ALLERGENS, AllergenInfo } from "../types";

interface AllergenFilterProps {
  selectedAllergenIds: number[];
  onChangeAllergenIds: (ids: number[]) => void;
}

export function AllergenFilter({ selectedAllergenIds, onChangeAllergenIds }: AllergenFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Load selected allergens from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("selected_allergens");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as number[];
        onChangeAllergenIds(parsed);
      } catch (e) {
        console.error("Error loading selected allergens", e);
      }
    }
  }, [onChangeAllergenIds]);

  const toggleAllergen = (id: number) => {
    const isChecked = selectedAllergenIds.includes(id);
    let updated: number[];
    if (isChecked) {
      updated = selectedAllergenIds.filter((item) => item !== id);
    } else {
      updated = [...selectedAllergenIds, id];
    }
    onChangeAllergenIds(updated);
    localStorage.setItem("selected_allergens", JSON.stringify(updated));
  };

  const clearAll = () => {
    onChangeAllergenIds([]);
    localStorage.removeItem("selected_allergens");
  };

  return (
    <div className="bg-white rounded-2xl border border-rose-100 p-5 shadow-sm flex flex-col gap-3">
      {/* Header Button to Toggle Collapse */}
      <button
        id="btn-toggle-allergy-panel"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left focus:outline-none"
      >
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-rose-50 rounded-xl text-rose-500">
            <ShieldAlert className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-stone-800 flex items-center gap-1.5">
              알레르기 안심 필터
              {selectedAllergenIds.length > 0 && (
                <span className="text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded-full font-extrabold font-mono">
                  {selectedAllergenIds.length}개 설정됨
                </span>
              )}
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">
              선택한 알레르기 유발 성분이 들어간 급식 메뉴를 강조해줍니다.
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-stone-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-stone-400" />
        )}
      </button>

      {/* Expandable Grid */}
      {isOpen && (
        <div className="mt-2 border-t border-rose-50/50 pt-4 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              알레르기 성분 선택
            </span>
            {selectedAllergenIds.length > 0 && (
              <button
                id="btn-clear-allergens"
                onClick={clearAll}
                className="text-xs text-stone-400 hover:text-rose-600 flex items-center gap-1 transition-colors font-medium"
              >
                <RefreshCw className="w-3 h-3" />
                모두 해제
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {ALLERGENS.map((allergen) => {
              const isChecked = selectedAllergenIds.includes(allergen.id);
              return (
                <button
                  key={allergen.id}
                  id={`allergen-toggle-${allergen.id}`}
                  onClick={() => toggleAllergen(allergen.id)}
                  className={`flex items-center justify-between p-2 rounded-xl border text-left transition-all ${
                    isChecked
                      ? "bg-rose-50 border-rose-300 text-rose-900 shadow-sm font-semibold"
                      : "bg-stone-50/50 border-stone-200 text-stone-600 hover:bg-stone-100/50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-sm leading-none flex-shrink-0">{allergen.emoji}</span>
                    <span className="text-xs truncate">{allergen.name}</span>
                    <span className="text-[9px] font-mono font-bold text-stone-400">
                      ({allergen.id})
                    </span>
                  </div>
                  {isChecked && (
                    <div className="w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3px]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
