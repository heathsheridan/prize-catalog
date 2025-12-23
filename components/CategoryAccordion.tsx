"use client";

import { Category, Prize } from "@/types/prize";
import { PrizeCard } from "./PrizeCard";

interface CategoryAccordionProps {
  category: Category;
  prizes: Prize[];
  isExpanded: boolean;
  onToggleCategory: () => void;
  expandedPrizes: Set<string>;
  onTogglePrize: (prizeId: string) => void;
  onUpdatePrize?: (prize: Prize) => void;
}

export function CategoryAccordion({
  category,
  prizes,
  isExpanded,
  onToggleCategory,
  expandedPrizes,
  onTogglePrize,
  onUpdatePrize,
}: CategoryAccordionProps) {
  const getBorderColor = () => {
    if (category.color === "yellow") return "border-yellow-200";
    if (category.color === "red") return "border-red-200";
    if (category.color === "blue") return "border-blue-200";
    if (category.color === "green") return "border-green-200";
    return "border-gray-200";
  };

  const getHeaderBg = () => {
    if (category.color === "yellow") return "bg-yellow-50 text-yellow-900";
    if (category.color === "red") return "bg-red-50 text-red-900";
    if (category.color === "blue") return "bg-blue-50 text-blue-900";
    if (category.color === "green") return "bg-green-50 text-green-900";
    return "bg-gray-50 text-gray-900";
  };

  const getDotColor = () => {
    if (category.color === "yellow") return "bg-yellow-500";
    if (category.color === "red") return "bg-red-500";
    if (category.color === "blue") return "bg-blue-500";
    if (category.color === "green") return "bg-green-500";
    return "bg-gray-500";
  };

  if (prizes.length === 0) return null;

  return (
    <div className={`rounded-lg border overflow-hidden ${getBorderColor()}`}>
      {/* Category Header */}
      <button
        onClick={onToggleCategory}
        className={`w-full px-4 py-3 flex items-center justify-between ${getHeaderBg()} hover:opacity-80`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${getDotColor()}`} />
          <span className="font-semibold">{category.name}</span>
          <span className="text-sm opacity-75">({prizes.length})</span>
        </div>
        <span>{isExpanded ? "▼" : "▶"}</span>
      </button>

      {/* Prizes */}
      {isExpanded && (
        <div className="bg-white divide-y divide-gray-100">
          {prizes.map((prize) => (
            <PrizeCard
              key={prize.id}
              prize={prize}
              isExpanded={expandedPrizes.has(prize.id)}
              onToggle={() => onTogglePrize(prize.id)}
              onUpdate={onUpdatePrize}
            />
          ))}
        </div>
      )}
    </div>
  );
}
