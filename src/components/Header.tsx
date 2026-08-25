import React from 'react';
import { Sparkles, ShoppingBag, Calculator, Calendar, PieChart, Layers, Download, MessageSquare, Plus, CheckCircle2 } from 'lucide-react';
import { PartyPlan } from '../types';
import { formatCurrency } from '../utils/calculator';

interface HeaderProps {
  currentPlan: PartyPlan;
  activeTab: 'shopping' | 'calculator' | 'timeline' | 'analytics' | 'templates';
  setActiveTab: (tab: 'shopping' | 'calculator' | 'timeline' | 'analytics' | 'templates') => void;
  onOpenWizard: () => void;
  onOpenChat: () => void;
  onOpenExport: () => void;
  onOpenCheckout: () => void;
  isChatOpen: boolean;
  totalEstimatedCost: number;
  totalItemsCount: number;
  checkedItemsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentPlan,
  activeTab,
  setActiveTab,
  onOpenWizard,
  onOpenChat,
  onOpenExport,
  onOpenCheckout,
  isChatOpen,
  totalEstimatedCost,
  totalItemsCount,
  checkedItemsCount,
}) => {
  const budget = currentPlan.details.budget || 250;
  const isOverBudget = totalEstimatedCost > budget;
  const budgetPercent = Math.min(100, Math.round((totalEstimatedCost / budget) * 100));

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg text-slate-900 tracking-tight">CymbalMart</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Shopping Agent
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block truncate max-w-xs md:max-w-md">
                {currentPlan.details.title} • {currentPlan.details.adultCount + currentPlan.details.kidCount} Guests
              </p>
            </div>
          </div>

          {/* Quick Metrics & Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Budget & Progress Chip */}
            <div className="hidden md:flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-500">Estimated Cost</div>
                <div className="text-sm font-bold text-slate-800 flex items-center gap-1">
                  <span>{formatCurrency(totalEstimatedCost)}</span>
                  <span className="text-xs font-normal text-slate-400">/ {formatCurrency(budget)}</span>
                </div>
              </div>
              <div className="w-16 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    isOverBudget ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
            </div>

            {/* Checklist items progress */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                <strong className="text-slate-800">{checkedItemsCount}</strong> of {totalItemsCount} bought
              </span>
            </div>

            {/* Plan Wizard Button */}
            <button
              onClick={onOpenWizard}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              title="Define event party type, headcount, theme, and budget"
            >
              <Plus className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">1. Define Event</span>
            </button>

            {/* Export Button */}
            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer shadow-2xs"
              title="Export formatted list for printing or messaging"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* 1-Click CymbalMart Checkout Button */}
            <button
              onClick={onOpenCheckout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer shadow-xs shadow-emerald-600/20"
              title="3. Refine & Checkout: Adjust constraints and send cart to CymbalMart"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>3. Checkout</span>
            </button>

            {/* CymbalMart Assistant Chatbot Button */}
            <button
              onClick={onOpenChat}
              className={`relative inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm ${
                isChatOpen
                  ? 'bg-emerald-700 text-white shadow-emerald-600/25 ring-2 ring-emerald-600/30'
                  : 'bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 text-white hover:opacity-95 shadow-emerald-600/20'
              }`}
              title="Chat with CymbalMart Assistant"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>CymbalMart Assistant</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="flex space-x-1 border-t border-slate-100 py-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('shopping')}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'shopping'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Shopping List</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
              activeTab === 'shopping' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
            }`}>
              {totalItemsCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('calculator')}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'calculator'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Drink & Food Math</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'timeline'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Prep Timeline</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Budget & Stores</span>
          </button>

          <button
            onClick={() => setActiveTab('templates')}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'templates'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Party Blueprints</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
