import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Check,
  Plus,
  Trash2,
  Filter,
  Search,
  CheckCircle2,
  DollarSign,
  Tag,
  Sparkles,
  ShoppingBag,
  Store,
  ChevronDown,
  ChevronRight,
  Edit3,
  AlertCircle,
  Percent,
  Copy,
  SlidersHorizontal,
  ArrowUpDown,
  CheckSquare,
  Square,
  RotateCcw,
  X,
  Save,
  Users,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { ItemCategory, ShoppingItem, StoreType } from '../types';
import { CATEGORY_LABELS, STORE_LABELS, formatCurrency } from '../utils/calculator';

interface ShoppingListViewProps {
  items: ShoppingItem[];
  onToggleItem: (id: string) => void;
  onUpdateItem: (id: string, updates: Partial<ShoppingItem>) => void;
  onDeleteItem: (id: string) => void;
  onAddItem: (item: Omit<ShoppingItem, 'id'>) => void;
  onOpenChatWithPrompt: (prompt: string) => void;
  targetBudget: number;
  guestCount?: number;
  onUpdateBudget?: (newBudget: number) => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  items,
  onToggleItem,
  onUpdateItem,
  onDeleteItem,
  onAddItem,
  onOpenChatWithPrompt,
  targetBudget,
  guestCount = 12,
  onUpdateBudget,
}) => {
  const [selectedStore, setSelectedStore] = useState<StoreType | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  const [filterEssentialsOnly, setFilterEssentialsOnly] = useState<boolean>(false);
  const [isEditingBudget, setIsEditingBudget] = useState<boolean>(false);
  const [tempBudgetInput, setTempBudgetInput] = useState<number>(targetBudget);

  // New item form state
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<ItemCategory>('food_produce');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemUnit, setNewItemUnit] = useState('pack');
  const [newItemPrice, setNewItemPrice] = useState(4.99);
  const [newItemStore, setNewItemStore] = useState<StoreType>('supermarket');
  const [newItemNotes, setNewItemNotes] = useState('');
  const [newItemEssential, setNewItemEssential] = useState<boolean>(true);

  // Full Item Edit Modal State
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);

  const toggleCategoryCollapse = (cat: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleToggle = (id: string, currentChecked: boolean) => {
    onToggleItem(id);
    if (!currentChecked) {
      try {
        confetti({
          particleCount: 25,
          spread: 45,
          origin: { y: 0.85 },
          colors: ['#10b981', '#6366f1', '#f59e0b', '#f43f5e'],
        });
      } catch (e) {
        // ignore
      }
    }
  };

  // Live Calculations (auto recalculates on any item update/delete/add)
  const totalCost = items.reduce((sum, i) => sum + (i.estimatedTotalPrice || 0), 0);
  const checkedCost = items
    .filter((i) => i.checked)
    .reduce((sum, i) => sum + (i.estimatedTotalPrice || 0), 0);
  const remainingCost = Math.max(0, totalCost - checkedCost);
  const totalCount = items.length;
  const checkedCount = items.filter((i) => i.checked).length;
  const progressPercent = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
  const budgetUtilizationPercent = targetBudget > 0 ? Math.round((totalCost / targetBudget) * 100) : 100;
  const budgetDelta = targetBudget - totalCost;
  const isOverBudget = totalCost > targetBudget;
  const costPerGuest = guestCount > 0 ? totalCost / guestCount : 0;

  // Filter items
  const filteredItems = items.filter((item) => {
    if (selectedStore !== 'all' && item.storeType !== selectedStore) return false;
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (filterEssentialsOnly && !item.isEssential) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name.toLowerCase().includes(q);
      const matchNotes = item.notes?.toLowerCase().includes(q);
      const matchDiet = item.dietaryTags?.some((t) => t.toLowerCase().includes(q));
      if (!matchName && !matchNotes && !matchDiet) return false;
    }
    return true;
  });

  // Categories present in the items array
  const categoriesPresent = Array.from(new Set(items.map((i) => i.category))) as ItemCategory[];

  const handleCreateNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const qty = Math.max(0.1, Number(newItemQty) || 1);
    const unitPrice = Math.max(0, Number(newItemPrice) || 0);

    onAddItem({
      name: newItemName.trim(),
      category: newItemCategory,
      quantity: qty,
      unit: newItemUnit.trim() || 'item',
      estimatedUnitPrice: unitPrice,
      estimatedTotalPrice: Number((qty * unitPrice).toFixed(2)),
      storeType: newItemStore,
      notes: newItemNotes.trim() || undefined,
      checked: false,
      isEssential: newItemEssential,
    });

    // Reset form
    setNewItemName('');
    setNewItemNotes('');
    setNewItemQty(1);
    setNewItemPrice(4.99);
    setShowAddForm(false);
  };

  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const qty = Math.max(0.1, Number(editingItem.quantity) || 1);
    const unitPrice = Math.max(0, Number(editingItem.estimatedUnitPrice) || 0);
    const calculatedTotal = Number((qty * unitPrice).toFixed(2));

    onUpdateItem(editingItem.id, {
      ...editingItem,
      quantity: qty,
      estimatedUnitPrice: unitPrice,
      estimatedTotalPrice: calculatedTotal,
    });

    setEditingItem(null);
  };

  const handleDuplicateItem = (item: ShoppingItem) => {
    onAddItem({
      name: `${item.name} (Copy)`,
      category: item.category,
      quantity: item.quantity,
      unit: item.unit,
      estimatedUnitPrice: item.estimatedUnitPrice,
      estimatedTotalPrice: item.estimatedTotalPrice,
      storeType: item.storeType,
      notes: item.notes,
      dietaryTags: item.dietaryTags ? [...item.dietaryTags] : undefined,
      checked: false,
      isEssential: item.isEssential,
    });
  };

  const handleMarkAll = (checkedStatus: boolean) => {
    items.forEach((item) => {
      if (item.checked !== checkedStatus) {
        onUpdateItem(item.id, { checked: checkedStatus });
      }
    });
  };

  const handleClearChecked = () => {
    items.filter((i) => i.checked).forEach((i) => onDeleteItem(i.id));
  };

  const handleApplySmartBudgetTrim = () => {
    // Trim 15% from non-essential items
    items
      .filter((i) => !i.isEssential)
      .forEach((item) => {
        const trimmedPrice = Math.max(1.0, Number((item.estimatedUnitPrice * 0.85).toFixed(2)));
        onUpdateItem(item.id, {
          estimatedUnitPrice: trimmedPrice,
          estimatedTotalPrice: Number((item.quantity * trimmedPrice).toFixed(2)),
          notes: item.notes ? `${item.notes} • Budget Trimmed` : 'Budget Trimmed to CymbalMart Value Brand',
        });
      });
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateBudget) {
      onUpdateBudget(tempBudgetInput);
    }
    setIsEditingBudget(false);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Header & Automatic Recalculation Summary Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                CymbalMart Smart Shopping List
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {totalCount} Items • Live Recalculation
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Add, update quantities, edit prices, and check off items. Totals and budget health recalculate automatically.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs shadow-emerald-600/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Item</span>
            </button>

            <button
              onClick={() =>
                onOpenChatWithPrompt(
                  'CymbalMart Assistant, please review my shopping list, check portions, and suggest 3 cost-effective brand substitutions.'
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ask CymbalMart Assistant</span>
            </button>
          </div>
        </div>

        {/* 4 Automatic Budget Recalculator Cards */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          {/* Card 1: Estimated Total Spend */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Cart Total
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {totalCount} items
              </span>
            </div>
            <div className="text-lg sm:text-xl font-black text-slate-900 mt-1">
              {formatCurrency(totalCost)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
              <span>{formatCurrency(costPerGuest)} / guest</span>
              <span className="text-slate-400">({guestCount} guests)</span>
            </div>
          </div>

          {/* Card 2: In-Cart / Purchased Value */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                In Cart / Checked
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                {progressPercent}%
              </span>
            </div>
            <div className="text-lg sm:text-xl font-black text-emerald-600 mt-1">
              {formatCurrency(checkedCost)}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              {formatCurrency(remainingCost)} left to collect
            </div>
          </div>

          {/* Card 3: Target Event Budget */}
          <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 relative">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Target Budget
              </span>
              <button
                type="button"
                onClick={() => {
                  setTempBudgetInput(targetBudget);
                  setIsEditingBudget(!isEditingBudget);
                }}
                className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 underline cursor-pointer"
              >
                {isEditingBudget ? 'Close' : 'Adjust'}
              </button>
            </div>

            {!isEditingBudget ? (
              <>
                <div className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                  {formatCurrency(targetBudget)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {budgetUtilizationPercent}% utilized
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveBudget} className="mt-1 flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500">$</span>
                <input
                  type="number"
                  min={20}
                  step={10}
                  value={tempBudgetInput}
                  onChange={(e) => setTempBudgetInput(Number(e.target.value) || 0)}
                  className="w-20 px-2 py-0.5 text-xs font-bold border border-emerald-400 rounded bg-white outline-none"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[11px] font-bold cursor-pointer hover:bg-emerald-700"
                >
                  Save
                </button>
              </form>
            )}
          </div>

          {/* Card 4: Budget Health Status */}
          <div
            className={`p-3.5 rounded-xl border ${
              isOverBudget
                ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Budget Delta
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                  isOverBudget ? 'bg-rose-200 text-rose-800' : 'bg-emerald-200 text-emerald-800'
                }`}
              >
                {isOverBudget ? 'Over Cap' : 'Under Cap'}
              </span>
            </div>
            <div
              className={`text-lg sm:text-xl font-black mt-1 ${
                isOverBudget ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {isOverBudget
                ? `+$${(totalCost - targetBudget).toFixed(2)}`
                : `-$${budgetDelta.toFixed(2)}`}
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5 truncate">
              {isOverBudget ? 'Trim non-essentials below' : 'Optimal budget headroom'}
            </div>
          </div>
        </div>

        {/* Live Budget Utilization Meter */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold flex items-center gap-1.5">
              <span>Budget Utilization Meter</span>
              <span className="text-[10px] text-slate-400">
                ({formatCurrency(totalCost)} of {formatCurrency(targetBudget)})
              </span>
            </span>
            <span className="font-bold text-slate-700">{budgetUtilizationPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-300 ${
                budgetUtilizationPercent > 100
                  ? 'bg-rose-500'
                  : budgetUtilizationPercent > 85
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(100, budgetUtilizationPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Inline Add Item Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateNewItem}
          className="bg-white rounded-2xl border-2 border-emerald-400 p-5 shadow-md space-y-4 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Add Custom Item to CymbalMart List</span>
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Item Name *
              </label>
              <input
                type="text"
                required
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="e.g. Organic Tortilla Chips or Fresh Mint Leaves"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={newItemCategory}
                onChange={(e) => setNewItemCategory(e.target.value as ItemCategory)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
              >
                {Object.entries(CATEGORY_LABELS).map(([catKey, info]) => (
                  <option key={catKey} value={catKey}>
                    {info.icon} {info.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min={0.1}
                step={0.5}
                value={newItemQty}
                onChange={(e) => setNewItemQty(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Unit</label>
              <input
                type="text"
                value={newItemUnit}
                onChange={(e) => setNewItemUnit(e.target.value)}
                placeholder="lbs, packs, bottles"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                min={0}
                step={0.25}
                value={newItemPrice}
                onChange={(e) => setNewItemPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Store / Department
              </label>
              <select
                value={newItemStore}
                onChange={(e) => setNewItemStore(e.target.value as StoreType)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
              >
                {Object.entries(STORE_LABELS).map(([sKey, sVal]) => (
                  <option key={sKey} value={sKey}>
                    {sVal.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between pt-1">
            <div className="flex-1 w-full">
              <input
                type="text"
                value={newItemNotes}
                onChange={(e) => setNewItemNotes(e.target.value)}
                placeholder="Notes or brand recommendation (e.g. Aisle 4 produce, organic)"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <label className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newItemEssential}
                  onChange={(e) => setNewItemEssential(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500"
                />
                <span>Essential Staple</span>
              </label>

              <div className="text-xs font-bold text-slate-900 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                Item Total: {formatCurrency((Number(newItemQty) || 1) * (Number(newItemPrice) || 0))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Add Item to Cart
            </button>
          </div>
        </form>
      )}

      {/* Filter & Bulk Quick Actions Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items, brands, notes, dietary tags..."
              className="w-full pl-9 pr-8 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            )}
          </div>

          {/* Store Filter Selector */}
          <div className="flex items-center gap-2">
            <Store className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value as any)}
              className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 font-medium text-slate-700"
            >
              <option value="all">🏬 All Stores & Aisles ({items.length})</option>
              {Object.entries(STORE_LABELS).map(([sKey, sVal]) => {
                const count = items.filter((i) => i.storeType === sKey).length;
                return (
                  <option key={sKey} value={sKey}>
                    {sVal.label} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Bulk Action Controls */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <button
              onClick={() => handleMarkAll(checkedCount < totalCount)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              title="Toggle all items as purchased or unpurchased"
            >
              {checkedCount === totalCount ? (
                <>
                  <Square className="w-3 h-3 text-slate-500" />
                  <span>Uncheck All</span>
                </>
              ) : (
                <>
                  <CheckSquare className="w-3 h-3 text-emerald-600" />
                  <span>Check All</span>
                </>
              )}
            </button>

            {checkedCount > 0 && (
              <button
                onClick={handleClearChecked}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                title="Remove checked items from shopping list"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear Checked ({checkedCount})</span>
              </button>
            )}

            {isOverBudget && (
              <button
                onClick={handleApplySmartBudgetTrim}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                title="Automatically trim 15% from non-essential items to save budget"
              >
                <Percent className="w-3 h-3 text-amber-600" />
                <span>Smart Trim 15%</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Categories ({items.length})
          </button>

          <button
            onClick={() => setFilterEssentialsOnly(!filterEssentialsOnly)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1 ${
              filterEssentialsOnly
                ? 'bg-amber-600 text-white font-bold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-3 h-3" />
            <span>Essentials Only</span>
          </button>

          {Object.entries(CATEGORY_LABELS).map(([catKey, catInfo]) => {
            const count = items.filter((i) => i.category === catKey).length;
            if (count === 0 && selectedCategory !== catKey) return null;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey as ItemCategory)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === catKey
                    ? 'bg-emerald-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span>{catInfo.icon}</span>
                <span>{catInfo.label}</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Item List by Category with Interactive Real-Time Row Editors */}
      {categoriesPresent.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No items in your shopping list yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Click "Add Custom Item" above or chat with CymbalMart Assistant to instantly populate your cart.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {categoriesPresent.map((catKey) => {
            const catItems = filteredItems.filter((i) => i.category === catKey);
            if (catItems.length === 0 && selectedCategory !== 'all') return null;
            if (catItems.length === 0 && (searchQuery || filterEssentialsOnly)) return null;

            const isCollapsed = collapsedCategories[catKey] || false;
            const catInfo = CATEGORY_LABELS[catKey] || { label: catKey, icon: '📦', color: 'slate' };
            const catSubtotal = catItems.reduce((acc, i) => acc + (i.estimatedTotalPrice || 0), 0);
            const catCheckedCount = catItems.filter((i) => i.checked).length;

            return (
              <div
                key={catKey}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                {/* Category Header with Live Subtotal */}
                <div
                  onClick={() => toggleCategoryCollapse(catKey)}
                  className="bg-slate-50/90 px-4 py-3 border-b border-slate-200 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 transition-colors select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{catInfo.icon}</span>
                    <span className="text-sm font-bold text-slate-800">{catInfo.label}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {catCheckedCount}/{catItems.length} in cart
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-700">
                      Subtotal: {formatCurrency(catSubtotal)}
                    </span>
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Items in Category with Direct Editing & Real-Time Calculation */}
                {!isCollapsed && (
                  <div className="divide-y divide-slate-100">
                    {catItems.map((item) => {
                      const storeMeta = STORE_LABELS[item.storeType] || {
                        label: item.storeType,
                        badge: 'bg-slate-100 text-slate-700',
                      };

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 sm:px-4 sm:py-3 transition-colors ${
                            item.checked ? 'bg-slate-50/70 opacity-80' : 'hover:bg-emerald-50/20'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            {/* Left: Checkbox, Name, Badges, Notes */}
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <button
                                type="button"
                                onClick={() => handleToggle(item.id, item.checked)}
                                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                  item.checked
                                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                    : 'border-slate-300 hover:border-emerald-500 bg-white'
                                }`}
                                title={item.checked ? 'Mark uncollected' : 'Mark collected'}
                              >
                                {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </button>

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`text-sm font-semibold truncate ${
                                      item.checked
                                        ? 'line-through text-slate-400'
                                        : 'text-slate-900'
                                    }`}
                                  >
                                    {item.name}
                                  </span>

                                  {/* Store / Aisle Badge */}
                                  <span
                                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${storeMeta.badge}`}
                                  >
                                    {storeMeta.label}
                                  </span>

                                  {/* Essential Tag */}
                                  {item.isEssential && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                                      Staple
                                    </span>
                                  )}

                                  {/* Dietary tags */}
                                  {item.dietaryTags?.map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>

                                {/* Notes or Recommendations */}
                                {item.notes && (
                                  <p className="text-xs text-slate-500 mt-0.5 italic flex items-center gap-1">
                                    <span>💡</span>
                                    <span>{item.notes}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Right: Quantity Stepper, Price Inputs, & Quick Actions */}
                            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                              {/* Quantity Stepper & Quick Direct Edit */}
                              <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden text-xs shadow-2xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextQty = Math.max(0.5, item.quantity - 1);
                                    onUpdateItem(item.id, {
                                      quantity: nextQty,
                                      estimatedTotalPrice: Number((nextQty * item.estimatedUnitPrice).toFixed(2)),
                                    });
                                  }}
                                  className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold cursor-pointer"
                                  title="Decrease quantity"
                                >
                                  -
                                </button>

                                <input
                                  type="number"
                                  min={0.1}
                                  step={0.5}
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const val = Math.max(0.1, parseFloat(e.target.value) || 1);
                                    onUpdateItem(item.id, {
                                      quantity: val,
                                      estimatedTotalPrice: Number((val * item.estimatedUnitPrice).toFixed(2)),
                                    });
                                  }}
                                  className="w-12 text-center py-0.5 text-xs font-bold text-slate-800 bg-transparent border-x border-slate-100 outline-none"
                                  title="Edit quantity directly"
                                />

                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextQty = item.quantity + 1;
                                    onUpdateItem(item.id, {
                                      quantity: nextQty,
                                      estimatedTotalPrice: Number((nextQty * item.estimatedUnitPrice).toFixed(2)),
                                    });
                                  }}
                                  className="px-2 py-1 hover:bg-slate-100 text-slate-600 font-bold cursor-pointer"
                                  title="Increase quantity"
                                >
                                  +
                                </button>
                                <span className="px-1.5 py-1 text-[11px] text-slate-500 bg-slate-50 border-l border-slate-100">
                                  {item.unit}
                                </span>
                              </div>

                              {/* Price Display & Direct Unit Price Editor */}
                              <div className="text-right min-w-[75px]">
                                <div className="text-xs font-black text-slate-900">
                                  {formatCurrency(item.estimatedTotalPrice)}
                                </div>
                                <div className="text-[10px] text-slate-400 flex items-center justify-end gap-0.5">
                                  <span>@</span>
                                  <input
                                    type="number"
                                    min={0}
                                    step={0.25}
                                    value={item.estimatedUnitPrice}
                                    onChange={(e) => {
                                      const p = Math.max(0, parseFloat(e.target.value) || 0);
                                      onUpdateItem(item.id, {
                                        estimatedUnitPrice: p,
                                        estimatedTotalPrice: Number((item.quantity * p).toFixed(2)),
                                      });
                                    }}
                                    className="w-12 text-right text-[10px] text-slate-600 font-medium bg-transparent hover:bg-slate-100 rounded px-1 outline-none focus:ring-1 focus:ring-emerald-500"
                                    title="Edit unit price (auto-recalculates total)"
                                  />
                                </div>
                              </div>

                              {/* Action Buttons: Edit Modal, Duplicate, Delete */}
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingItem(item)}
                                  className="p-1.5 text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                  title="Full Edit Details"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDuplicateItem(item)}
                                  className="p-1.5 text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                                  title="Duplicate Item"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.id)}
                                  className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Remove item"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Comprehensive Item Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
            <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-bold text-xs">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Edit Shopping Item Details</h3>
                  <p className="text-[11px] text-slate-300">
                    Adjust quantity, pricing, category, aisle or notes
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editingItem.category}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, category: e.target.value as ItemCategory })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white font-medium"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([catKey, info]) => (
                      <option key={catKey} value={catKey}>
                        {info.icon} {info.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Store / Department
                  </label>
                  <select
                    value={editingItem.storeType}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, storeType: e.target.value as StoreType })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white font-medium"
                  >
                    {Object.entries(STORE_LABELS).map(([sKey, sVal]) => (
                      <option key={sKey} value={sKey}>
                        {sVal.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step={0.5}
                    value={editingItem.quantity}
                    onChange={(e) => {
                      const qty = parseFloat(e.target.value) || 1;
                      setEditingItem({
                        ...editingItem,
                        quantity: qty,
                        estimatedTotalPrice: Number((qty * editingItem.estimatedUnitPrice).toFixed(2)),
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    value={editingItem.unit}
                    onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Unit Price ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={0.25}
                    value={editingItem.estimatedUnitPrice}
                    onChange={(e) => {
                      const price = parseFloat(e.target.value) || 0;
                      setEditingItem({
                        ...editingItem,
                        estimatedUnitPrice: price,
                        estimatedTotalPrice: Number((editingItem.quantity * price).toFixed(2)),
                      });
                    }}
                    className="w-full px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Live Item Total Math Box */}
              <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs">
                <span className="text-emerald-900 font-medium">
                  Calculated Item Total ({editingItem.quantity} {editingItem.unit} × {formatCurrency(editingItem.estimatedUnitPrice)}):
                </span>
                <span className="text-base font-black text-emerald-800">
                  {formatCurrency((editingItem.quantity || 1) * (editingItem.estimatedUnitPrice || 0))}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notes & Recommendations
                </label>
                <input
                  type="text"
                  value={editingItem.notes || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  placeholder="e.g. Look for organic seal, Aisle 3"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.isEssential}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, isEssential: e.target.checked })
                    }
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Mark as Essential Staple</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save & Recalculate</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
