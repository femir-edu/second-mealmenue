/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Search, Star, StarOff, School as SchoolIcon, Loader2, Pin, MapPin, Sparkles } from "lucide-react";
import { School } from "../types";

interface SchoolSearchProps {
  currentSchool: School | null;
  onSelectSchool: (school: School) => void;
}

export function SchoolSearch({ currentSchool, onSelectSchool }: SchoolSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<School[]>([]);
  const [favorites, setFavorites] = useState<School[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Load favorites from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("favorite_schools");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as School[];
        setFavorites(parsed);
        // If there's no current school selected, select the first favorite or default
        if (!currentSchool && parsed.length > 0) {
          const defaultSchool = parsed[0];
          onSelectSchool(defaultSchool);
        }
      } catch (e) {
        console.error("Error loading favorite schools", e);
      }
    }
  }, [currentSchool, onSelectSchool]);

  const saveFavorites = (newFavs: School[]) => {
    setFavorites(newFavs);
    localStorage.setItem("favorite_schools", JSON.stringify(newFavs));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/school?name=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.schools || []);
        if (data.schools?.length === 0) {
          setMessage(data.message || "검색 결과가 없습니다.");
        }
      } else {
        setMessage(data.error || "검색 중 오류가 발생했습니다.");
      }
    } catch (err) {
      setMessage("서버와 통신할 수 없습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = (school: School, e: React.MouseEvent) => {
    e.stopPropagation();
    const isAlreadyFav = favorites.some((f) => f.sdSchulCode === school.sdSchulCode);
    let updated: School[];
    if (isAlreadyFav) {
      updated = favorites.filter((f) => f.sdSchulCode !== school.sdSchulCode);
    } else {
      updated = [...favorites, school];
    }
    saveFavorites(updated);
  };

  const isFavorite = (school: School) => {
    return favorites.some((f) => f.sdSchulCode === school.sdSchulCode);
  };

  return (
    <div className="bg-white rounded-2xl border border-amber-100 p-6 shadow-sm flex flex-col gap-5">
      <div>
        <h3 className="text-lg font-semibold text-stone-800 flex items-center gap-2">
          <SchoolIcon className="w-5 h-5 text-amber-500" />
          경남 초등학교 설정
        </h3>
        <p className="text-xs text-stone-500 mt-1">경남 지역의 초등학교를 검색하고 등록해보세요.</p>
      </div>

      {/* Favorites / Saved Schools */}
      {favorites.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-stone-500 flex items-center gap-1">
            <Pin className="w-3 h-3 text-amber-500 rotate-45" /> 즐겨찾는 학교
          </span>
          <div className="flex flex-wrap gap-2">
            {favorites.map((school) => {
              const isSelected = currentSchool?.sdSchulCode === school.sdSchulCode;
              return (
                <button
                  key={school.sdSchulCode}
                  id={`fav-school-${school.sdSchulCode}`}
                  onClick={() => onSelectSchool(school)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-amber-500 text-white shadow-sm ring-2 ring-amber-300 ring-offset-1"
                      : "bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200"
                  }`}
                >
                  <span className="truncate max-w-[150px]">{school.schulNm}</span>
                  <Star
                    className={`w-3.5 h-3.5 fill-current ${
                      isSelected ? "text-white" : "text-amber-400"
                    }`}
                    onClick={(e) => toggleFavorite(school, e)}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Search Input Form */}
      <form onSubmit={handleSearch} className="relative">
        <input
          id="school-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="예: 가호초등학교, 아림초, 신양초"
          className="w-full pl-10 pr-16 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-stone-800 placeholder:text-stone-400"
        />
        <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-stone-400" />
        <button
          id="school-search-submit"
          type="submit"
          disabled={isLoading}
          className="absolute right-2 top-2 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white rounded-lg text-xs font-medium transition-all flex items-center gap-1"
        >
          {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "검색"}
        </button>
      </form>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1 border-t border-stone-100 pt-3">
          <span className="text-xs font-semibold text-stone-500">검색 결과 ({searchResults.length})</span>
          <div className="flex flex-col gap-1.5">
            {searchResults.map((school) => {
              const isSelected = currentSchool?.sdSchulCode === school.sdSchulCode;
              const isFav = isFavorite(school);
              return (
                <div
                  key={school.sdSchulCode}
                  id={`search-item-${school.sdSchulCode}`}
                  onClick={() => {
                    onSelectSchool(school);
                    // Append to favorites automatically if none exist, or if they want to toggle it manually
                    if (favorites.length === 0) {
                      saveFavorites([school]);
                    }
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl text-left cursor-pointer transition-all border ${
                    isSelected
                      ? "bg-amber-50/50 border-amber-300 shadow-sm"
                      : "bg-white border-stone-100 hover:bg-stone-50 hover:border-stone-200"
                  }`}
                >
                  <div className="flex flex-col gap-1 min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold font-mono">
                        {school.schulKndScNm}
                      </span>
                      <span className="text-sm font-semibold text-stone-800 truncate">{school.schulNm}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-stone-400">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{school.orgRdnma || school.lctnScNm}</span>
                    </div>
                  </div>
                  <button
                    id={`toggle-fav-btn-${school.sdSchulCode}`}
                    onClick={(e) => toggleFavorite(school, e)}
                    className="p-2 hover:bg-amber-50 rounded-lg transition-colors flex-shrink-0"
                    title={isFav ? "즐겨찾기 해제" : "즐겨찾기 추가"}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        isFav ? "text-amber-400 fill-amber-400" : "text-stone-300 hover:text-amber-400"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {message && (
        <p className="text-xs text-stone-500 text-center italic bg-stone-50 py-2 rounded-lg">
          {message}
        </p>
      )}

      {/* Selected School Banner */}
      {currentSchool ? (
        <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-amber-50 to-orange-50/50 rounded-xl border border-amber-100">
          <div className="p-2 bg-amber-500 rounded-lg text-white shadow-sm flex-shrink-0">
            <SchoolIcon className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-bold text-amber-600 tracking-wider uppercase block">CURRENT SELECTED</span>
            <span className="text-sm font-bold text-stone-800 truncate block">{currentSchool.schulNm}</span>
            <span className="text-xs text-stone-400 truncate block">{currentSchool.atptOfcdcScNm}</span>
          </div>
        </div>
      ) : (
        <div className="text-center py-4 px-2 border border-dashed border-stone-200 rounded-xl bg-stone-50/50 flex flex-col items-center gap-1.5">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <p className="text-xs font-semibold text-stone-600">선택된 학교가 없습니다.</p>
          <p className="text-[11px] text-stone-400">위 검색창에서 학교명을 검색하여 선택해주세요!</p>
        </div>
      )}
    </div>
  );
}
