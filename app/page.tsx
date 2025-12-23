"use client";

import { useState, useMemo } from "react";
import { PrizeData, Prize, Category } from "@/types/prize";
import prizeData from "@/data/prize-data-simplified.json";
import { CategoryAccordion } from "@/components/CategoryAccordion";
import { CreatePrizeForm } from "@/components/CreatePrizeForm";
import { UpdatePrizeForm } from "@/components/UpdatePrizeForm";
import { Plus } from "lucide-react";

export default function Home() {
  const [prizes, setPrizes] = useState<Prize[]>((prizeData as PrizeData).prizes);
  const data = { ...(prizeData as PrizeData), prizes };
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(["high_value", "standard_recurring", "low_value_cash", "low_value_prize_in_kind"])
  );
  const [expandedPrizes, setExpandedPrizes] = useState<Set<string>>(new Set());
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [prizeToUpdate, setPrizeToUpdate] = useState<Prize | null>(null);

  const filteredPrizes = useMemo(() => {
    return prizes.filter((prize: Prize) =>
      prize.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [prizes, searchTerm]);

  const prizesByCategory = useMemo(() => {
    return data.categories
      .map((cat: Category) => ({
        ...cat,
        prizes: filteredPrizes.filter((p: Prize) => p.category === cat.id),
      }))
      .filter((cat) => cat.prizes.length > 0);
  }, [data.categories, filteredPrizes]);

  const stats = useMemo(() => {
    return {
      total: filteredPrizes.length,
      active: filteredPrizes.filter((p: Prize) => p.status === "active").length,
      etpEligible: filteredPrizes.filter((p: Prize) => p.configuration.etp_eligible).length,
      canBeGift: filteredPrizes.filter((p: Prize) => p.operational_flags.can_be_used_as_gift).length,
    };
  }, [filteredPrizes]);

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev: Set<string>) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const togglePrize = (prizeId: string) => {
    setExpandedPrizes((prev: Set<string>) => {
      const next = new Set(prev);
      if (next.has(prizeId)) next.delete(prizeId);
      else next.add(prizeId);
      return next;
    });
  };

  const handleSavePrize = (newPrize: Prize) => {
    setPrizes((prev) => [...prev, newPrize]);
    setShowCreateForm(false);
  };

  const handleUpdatePrize = (prize: Prize) => {
    setPrizeToUpdate(prize);
    setShowUpdateForm(true);
  };

  const handleSaveUpdatedPrize = (updatedPrize: Prize) => {
    setPrizes((prev) => prev.map((p) => (p.id === updatedPrize.id ? updatedPrize : p)));
    setShowUpdateForm(false);
    setPrizeToUpdate(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Prize Catalogue</h1>
              <p className="text-sm text-gray-600">Configure once, use in every draw</p>
            </div>
            <button
              onClick={() => setShowCreateForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Prize
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="text-xs text-gray-600 mb-1">Total Prizes</div>
              <div className="text-xl font-bold text-gray-900">{stats.total}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-xs text-green-700 mb-1">Active</div>
              <div className="text-xl font-bold text-green-700">{stats.active}</div>
            </div>
            <div className="bg-amber-50 rounded-lg p-3">
              <div className="text-xs text-amber-700 mb-1">ETP Eligible</div>
              <div className="text-xl font-bold text-amber-700">{stats.etpEligible}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-xs text-purple-700 mb-1">Can be Gifts</div>
              <div className="text-xl font-bold text-purple-700">{stats.canBeGift}</div>
            </div>
          </div>

          {/* Search */}
          <input
            type="text"
            placeholder="Search prizes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        {/* Categories */}
        <div className="space-y-4">
          {prizesByCategory.map((category: Category & { prizes: Prize[] }) => (
            <CategoryAccordion
              key={category.id}
              category={category}
              prizes={category.prizes}
              isExpanded={expandedCategories.has(category.id)}
              onToggleCategory={() => toggleCategory(category.id)}
              expandedPrizes={expandedPrizes}
              onTogglePrize={togglePrize}
              onUpdatePrize={handleUpdatePrize}
            />
          ))}
        </div>
      </div>

      {/* Create Prize Form Modal */}
      <CreatePrizeForm
        isOpen={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSave={handleSavePrize}
        existingPrizes={prizes}
        categories={data.categories}
      />

      {/* Update Prize Form Modal */}
      <UpdatePrizeForm
        isOpen={showUpdateForm}
        onClose={() => {
          setShowUpdateForm(false);
          setPrizeToUpdate(null);
        }}
        onSave={handleSaveUpdatedPrize}
        existingPrizes={prizes}
        categories={data.categories}
        prizeToUpdate={prizeToUpdate}
      />
    </div>
  );
}
