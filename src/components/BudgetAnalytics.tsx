import React, { useState } from 'react';
import {
  PieChart,
  DollarSign,
  TrendingDown,
  Store,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Percent,
  Check,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';
import { PartyPlan, StoreType, ItemCategory } from '../types';
import { CATEGORY_LABELS, STORE_LABELS, formatCurrency } from '../utils/calculator';

interface BudgetAnalyticsProps {
  plan: PartyPlan;
  onOpenChatWithPrompt: (prompt: string) => void;
}

export const BudgetAnalytics: React.FC<BudgetAnalyticsProps> = ({ plan, onOpenChatWithPrompt }) => {
  const [targetBudgetInput, setTargetBudgetInput] = useState<number>(plan.details.budget || 250);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [optimizationResult, setOptimizationResult] = useState<any>(null);

  const totalCost = plan.items.reduce((sum, i) => sum + (i.estimatedTotalPrice || 0), 0);
  const budget = plan.details.budget || 250;
  const guestCount = Math.max(1, plan.details.adultCount + plan.details.kidCount);
  const costPerGuest = totalCost / guestCount;

  // Breakdown by Category
  const categoryTotals: Record<string, number> = {};
  plan.items.forEach((item) => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + (item.estimatedTotalPrice || 0);
  });

  // Breakdown by Store
  const storeTotals: Record<string, number> = {};
  plan.items.forEach((item) => {
    storeTotals[item.storeType] = (storeTotals[item.storeType] || 0) + (item.estimatedTotalPrice || 0);
  });

  const handleRunOptimization = async () => {
    setIsOptimizing(true);
    try {
      const res = await fetch('/api/party/optimize-budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, targetBudget: targetBudgetInput }),
      });
      const data = await res.json();
      setOptimizationResult(data);
    } catch (e) {
      console.error('Optimization error:', e);
    } finally {
      setIsOptimizing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Budget & Store Logistics Intelligence</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                ${costPerGuest.toFixed(2)} / Guest
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Visualize where your party funds are allocated and discover high-impact wholesale & recipe savings.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <div className="text-right">
              <div className="text-[10px] uppercase font-semibold text-slate-500">Target Budget</div>
              <div className="text-sm font-bold text-slate-900">{formatCurrency(budget)}</div>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-500">Total Items</div>
              <div className="text-sm font-bold text-slate-900">{plan.items.length} items</div>
            </div>
          </div>
        </div>

        {/* 3 Metric Tiles */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="text-xs font-semibold text-slate-500">Total Estimated Spend</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{formatCurrency(totalCost)}</div>
            <div className="text-xs text-slate-500 mt-1">
              {totalCost <= budget ? (
                <span className="text-emerald-600 font-semibold">
                  ✓ {formatCurrency(budget - totalCost)} under target budget
                </span>
              ) : (
                <span className="text-rose-600 font-semibold">
                  ⚠ {formatCurrency(totalCost - budget)} over target budget
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="text-xs font-semibold text-slate-500">Cost Per Guest</div>
            <div className="text-2xl font-black text-indigo-600 mt-1">
              {formatCurrency(costPerGuest)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Based on {guestCount} guests ({plan.details.adultCount} adults, {plan.details.kidCount} kids)
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="text-xs font-semibold text-slate-500">Store Stops Needed</div>
            <div className="text-2xl font-black text-amber-600 mt-1">
              {Object.keys(storeTotals).length} Outlets
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Organized for minimum driving trips
            </div>
          </div>
        </div>
      </div>

      {/* Spend Breakdown Grids: Categories & Stores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-indigo-600" />
              <span>Spend by Category</span>
            </span>
            <span className="text-xs font-normal text-slate-500">
              {Object.keys(categoryTotals).length} Categories
            </span>
          </h3>

          <div className="space-y-3">
            {Object.entries(categoryTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([catKey, amount]) => {
                const info = CATEGORY_LABELS[catKey as ItemCategory] || {
                  label: catKey,
                  icon: '📦',
                  color: 'slate',
                };
                const percentage = totalCost > 0 ? Math.round((amount / totalCost) * 100) : 0;

                return (
                  <div key={catKey} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <span>{info.icon}</span>
                        <span>{info.label}</span>
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatCurrency(amount)} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Store Logistics Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Store className="w-4 h-4 text-rose-600" />
              <span>Shopping Route by Store</span>
            </span>
            <span className="text-xs font-normal text-slate-500">
              Trip Efficiency
            </span>
          </h3>

          <div className="space-y-3">
            {Object.entries(storeTotals)
              .sort((a, b) => b[1] - a[1])
              .map(([storeKey, amount]) => {
                const storeInfo = STORE_LABELS[storeKey as StoreType] || {
                  label: storeKey,
                  badge: '',
                };
                const itemCount = plan.items.filter((i) => i.storeType === storeKey).length;
                const percentage = totalCost > 0 ? Math.round((amount / totalCost) * 100) : 0;

                return (
                  <div key={storeKey} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-slate-500" />
                        <span>{storeInfo.label}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          ({itemCount} items)
                        </span>
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatCurrency(amount)} ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* AI Budget Optimizer Module */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-400/20 text-amber-300">
                <TrendingDown className="w-5 h-5" />
              </span>
              <h3 className="text-base font-bold text-white">AI Budget Optimizer</h3>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-lg">
              Let the AI agent audit your items to find wholesale swaps, batch savings, and menu alternatives.
            </p>
          </div>

          <button
            onClick={handleRunOptimization}
            disabled={isOptimizing}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isOptimizing ? 'Analyzing List...' : 'Audit & Optimize Spend'}</span>
          </button>
        </div>

        {/* Results */}
        {optimizationResult && (
          <div className="mt-5 pt-5 border-t border-slate-700 space-y-4 animate-in fade-in duration-300">
            <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4" />
              <span>{optimizationResult.summaryTip}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {optimizationResult.recommendations?.map((rec: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white/10 backdrop-blur-xs border border-white/10 p-3.5 rounded-xl text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between text-amber-300 font-bold">
                    <span>{rec.itemOrCategory}</span>
                    <span>Save ~${rec.estimatedSavings}</span>
                  </div>
                  <p className="text-slate-200 text-[11px] leading-relaxed">{rec.strategy}</p>
                  <button
                    onClick={() =>
                      onOpenChatWithPrompt(
                        `Apply budget strategy for ${rec.itemOrCategory}: ${rec.strategy}`
                      )
                    }
                    className="text-[10px] text-amber-300 hover:underline pt-1 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Apply with AI Agent</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
