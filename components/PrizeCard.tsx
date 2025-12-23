"use client";

import { Prize } from "@/types/prize";
import { Edit } from "lucide-react";

interface PrizeCardProps {
  prize: Prize;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate?: (prize: Prize) => void;
}

export function PrizeCard({ prize, isExpanded, onToggle, onUpdate }: PrizeCardProps) {
  const getIconContent = () => {
    if (prize.display.icon.includes("cash")) return "£";
    if (prize.display.icon.includes("star")) return "★";
    return "🎁";
  };

  const getIconGradient = () => {
    if (prize.display.icon === "star-gold") {
      return "bg-gradient-to-br from-yellow-400 to-yellow-600";
    }
    if (prize.display.icon === "cash-red") {
      return "bg-gradient-to-br from-red-500 to-red-700";
    }
    if (prize.display.icon === "cash-blue") {
      return "bg-gradient-to-br from-blue-400 to-blue-600";
    }
    if (prize.display.icon === "gift-blue") {
      return "bg-gradient-to-br from-blue-400 to-blue-600";
    }
    if (prize.display.icon === "gift-green") {
      return "bg-gradient-to-br from-green-400 to-green-600";
    }
    return "bg-gradient-to-br from-gray-400 to-gray-600";
  };

  return (
    <div>
      {/* Prize Row */}
      <div
        onClick={onToggle}
        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${
          isExpanded ? "bg-blue-50 border-l-4 border-l-blue-500" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          {/* Icon */}
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getIconGradient()}`}
          >
            <span className="text-white font-bold text-lg">{getIconContent()}</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium text-gray-900">{prize.name}</h4>
              <span className="text-xs text-gray-500">v{prize.version}</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 border border-green-300 font-medium">
                Active
              </span>
              <span className="text-gray-600">{prize.display.description_short}</span>
              {prize.children && (
                <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 font-medium">
                  Hierarchical
                </span>
              )}
              {prize.configuration.etp_eligible && (
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700 font-medium">
                  ETP Eligible
                </span>
              )}
              {prize.operational_flags.drives_high_ce_contact && (
                <span className="px-2 py-0.5 rounded bg-orange-100 text-orange-700 font-medium">
                  ⚠ High Contact
                </span>
              )}
              {prize.operational_flags.can_be_used_as_gift && (
                <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-700 font-medium">
                  Can be Gift
                </span>
              )}
            </div>
          </div>

          {/* Value */}
          <div className="text-right flex-shrink-0">
            <div className="font-bold text-gray-900">{prize.display.display_value}</div>
            {prize.variants && (
              <div className="text-xs text-gray-500">{prize.variants.length} variants</div>
            )}
          </div>

          {/* Update Button */}
          {onUpdate && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpdate(prize);
              }}
              className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1"
              title="Update Prize"
            >
              <Edit className="w-4 h-4" />
              Update
            </button>
          )}

          <span className="text-gray-400">›</span>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && prize.children && (
        <div className="px-4 py-3 ml-14 bg-gray-50 border-t border-gray-200">
          <div className="text-xs font-medium text-gray-600 mb-2">Prize Structure:</div>
          {prize.children.map((child, idx) => (
            <div key={idx} className="flex items-center gap-2 text-sm text-gray-700 mb-1">
              <span>→</span>
              <span className="font-medium">{child.name}:</span>
              <span>£{(child.value / 1000).toFixed(0)}k</span>
              <span className="text-gray-500 text-xs">({child.draw_level})</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
