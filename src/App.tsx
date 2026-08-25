/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ShoppingListView } from './components/ShoppingListView';
import { DrinkFoodCalculator } from './components/DrinkFoodCalculator';
import { PartyTimelineView } from './components/PartyTimelineView';
import { BudgetAnalytics } from './components/BudgetAnalytics';
import { TemplatesGallery } from './components/TemplatesGallery';
import { PartySetupModal } from './components/PartySetupModal';
import { CymbalMartCheckoutModal } from './components/CymbalMartCheckoutModal';
import { AgentChatDrawer } from './components/AgentChatDrawer';
import { ExportModal } from './components/ExportModal';
import { STARTER_PARTY_TEMPLATES } from './data/templates';
import { AgentChatMessage, PartyDetails, PartyPlan, ShoppingItem } from './types';
import { Sparkles, AlertCircle, ShoppingBag, CheckCircle2, ChevronRight, Settings, SlidersHorizontal, ArrowRight, Bot, MessageSquare } from 'lucide-react';
import { formatCurrency } from './utils/calculator';

const STORAGE_KEY_PLAN = 'party_planner_active_plan_v2';
const STORAGE_KEY_CHAT = 'party_planner_chat_history_v2';

export default function App() {
  // Plan state
  const [currentPlan, setCurrentPlan] = useState<PartyPlan>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PLAN);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved party plan from localStorage:', e);
    }
    return STARTER_PARTY_TEMPLATES[0];
  });

  // Active view tab
  const [activeTab, setActiveTab] = useState<'shopping' | 'calculator' | 'timeline' | 'analytics' | 'templates'>('shopping');

  // Modals & Drawers state
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isSendingChat, setIsSendingChat] = useState<boolean>(false);

  // Chat message history
  const [chatMessages, setChatMessages] = useState<AgentChatMessage[]>(() => {
    try {
      const savedChat = localStorage.getItem(STORAGE_KEY_CHAT);
      if (savedChat) {
        return JSON.parse(savedChat);
      }
    } catch (e) {
      console.warn('Failed to parse saved chat history:', e);
    }
    return [
      {
        id: 'msg-welcome-1',
        sender: 'agent',
        text: `👋 Hello! I'm your CymbalMart Assistant.\n\nI can help you plan your event, balance food and drink portions, suggest budget-friendly swaps at CymbalMart, add specialty items to your cart, or locate items in store aisles.\n\nHow can I help you prepare for "${STARTER_PARTY_TEMPLATES[0].details.title}" today?`,
        timestamp: new Date().toISOString(),
        quickActions: [
          { label: '🍹 Suggest batch cocktail recipe', actionType: 'ask_question' },
          { label: '💰 How to save $30 on this list', actionType: 'adjust_budget' },
          { label: '🧀 Add gluten-free / vegan swaps', actionType: 'ask_question' },
          { label: '🧊 Check ice & beverage calculation', actionType: 'ask_question' },
        ],
      },
    ];
  });

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PLAN, JSON.stringify(currentPlan));
    } catch (e) {
      console.error('Failed to save party plan to localStorage:', e);
    }
  }, [currentPlan]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CHAT, JSON.stringify(chatMessages));
    } catch (e) {
      console.error('Failed to save chat history to localStorage:', e);
    }
  }, [chatMessages]);

  // Shopping list CRUD handlers
  const handleToggleItem = (itemId: string) => {
    setCurrentPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateItem = (itemId: string, updates: Partial<ShoppingItem>) => {
    setCurrentPlan((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const updatedItem = { ...item, ...updates };

        // Automatically recalculate item total price if quantity or unit price changed
        const qty = updates.quantity !== undefined ? Number(updates.quantity) : item.quantity;
        const unitPrice = updates.estimatedUnitPrice !== undefined ? Number(updates.estimatedUnitPrice) : item.estimatedUnitPrice;

        if (updates.estimatedTotalPrice === undefined && (updates.quantity !== undefined || updates.estimatedUnitPrice !== undefined)) {
          updatedItem.estimatedTotalPrice = Number((qty * unitPrice).toFixed(2));
        }

        return updatedItem;
      }),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateBudget = (newBudget: number) => {
    const validBudget = Math.max(10, Number(newBudget) || 100);
    setCurrentPlan((prev) => ({
      ...prev,
      details: {
        ...prev.details,
        budget: validBudget,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    setCurrentPlan((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== itemId),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddItem = (newItem: Omit<ShoppingItem, 'id'>) => {
    const itemWithId: ShoppingItem = {
      ...newItem,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      checked: false,
      estimatedTotalPrice: Number(newItem.quantity * newItem.estimatedUnitPrice) || 0,
    };
    setCurrentPlan((prev) => ({
      ...prev,
      items: [itemWithId, ...prev.items],
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddMultipleItems = (newItems: Omit<ShoppingItem, 'id'>[]) => {
    const formatted: ShoppingItem[] = newItems.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
      checked: false,
      estimatedTotalPrice: Number(item.quantity * item.estimatedUnitPrice) || 0,
    }));
    setCurrentPlan((prev) => ({
      ...prev,
      items: [...formatted, ...prev.items],
      updatedAt: new Date().toISOString(),
    }));
  };

  // Timeline handlers
  const handleToggleTask = (phaseId: string, taskId: string) => {
    setCurrentPlan((prev) => ({
      ...prev,
      timeline: prev.timeline.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              tasks: phase.tasks.map((task) =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
              ),
            }
          : phase
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddTask = (phaseId: string, text: string) => {
    setCurrentPlan((prev) => ({
      ...prev,
      timeline: prev.timeline.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              tasks: [
                ...phase.tasks,
                {
                  id: `task-${Date.now()}`,
                  text,
                  completed: false,
                  category: 'prep',
                },
              ],
            }
          : phase
      ),
      updatedAt: new Date().toISOString(),
    }));
  };

  // AI Plan Generation
  const handleGeneratePlan = async (prompt: string, details: PartyDetails) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/party/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userPrompt: prompt, details }),
      });

      if (!response.ok) {
        throw new Error('Server returned error while generating party plan');
      }

      const newPlan: PartyPlan = await response.json();
      setCurrentPlan(newPlan);
      setIsWizardOpen(false);
      setActiveTab('shopping');

      // Add announcement to chat
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: 'agent',
          text: `🎉 I've generated your complete party shopping blueprint for "${newPlan.details.title}" with ${newPlan.items.length} categorized items, bar & beverage calculations, and a timeline schedule!`,
          timestamp: new Date().toISOString(),
          quickActions: [
            { label: 'Check beverage & ice portions', actionType: 'ask_question' },
            { label: 'Suggest dietary alternatives', actionType: 'ask_question' },
          ],
        },
      ]);
    } catch (err) {
      console.error('Error generating plan:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // AI Chat Assistant
  const handleSendMessage = async (messageText: string) => {
    const userMsgId = `user-msg-${Date.now()}`;
    const userMsg: AgentChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: messageText,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsSendingChat(true);

    try {
      const response = await fetch('/api/party/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          planContext: currentPlan,
        }),
      });

      const data = await response.json();

      setChatMessages((prev) => [
        ...prev,
        {
          id: `agent-msg-${Date.now()}`,
          sender: 'agent',
          text: data.text || "I've reviewed your request and updated suggestions.",
          suggestedItems: data.suggestedItems || [],
          quickActions: data.quickActions || [],
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error('Chat error:', err);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `agent-err-${Date.now()}`,
          sender: 'agent',
          text: "I'm having a brief connection issue, but here are some tips: for parties over 15 people, buy beverages and meat proteins in bulk wholesale packs, and prepare a batch cocktail pitcher ahead of time!",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleOpenChatWithPrompt = (prompt: string) => {
    setIsChatOpen(true);
    handleSendMessage(prompt);
  };

  const handleSelectTemplate = (template: PartyPlan) => {
    setCurrentPlan(template);
    setActiveTab('shopping');
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: 'agent',
        text: `Loaded the "${template.details.title}" blueprint with ${template.items.length} curated items. Feel free to tweak quantities or ask me to add custom touches!`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  // Metrics for header
  const totalEstimatedCost = currentPlan.items.reduce(
    (sum, i) => sum + (i.estimatedTotalPrice || 0),
    0
  );
  const totalItemsCount = currentPlan.items.length;
  const checkedItemsCount = currentPlan.items.filter((i) => i.checked).length;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* Navigation Header */}
      <Header
        currentPlan={currentPlan}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenWizard={() => setIsWizardOpen(true)}
        onOpenChat={() => setIsChatOpen(!isChatOpen)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        isChatOpen={isChatOpen}
        totalEstimatedCost={totalEstimatedCost}
        totalItemsCount={totalItemsCount}
        checkedItemsCount={checkedItemsCount}
      />

      {/* Critical User Journey (CUJ) Guided Workflow Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* 3 CUJ Steps */}
            <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-1">
              {/* Step 1: Define Event */}
              <button
                onClick={() => setIsWizardOpen(true)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-left group cursor-pointer shrink-0"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  1
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1 group-hover:text-emerald-700">
                    <span>Define Event</span>
                    <Settings className="w-3 h-3 text-slate-400 group-hover:text-emerald-600" />
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {currentPlan.details.adultCount + currentPlan.details.kidCount} Guests • {formatCurrency(currentPlan.details.budget)}
                  </div>
                </div>
              </button>

              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

              {/* Step 2: Review List */}
              <button
                onClick={() => setActiveTab('shopping')}
                className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-colors text-left cursor-pointer shrink-0 ${
                  activeTab === 'shopping' || activeTab === 'calculator' || activeTab === 'analytics'
                    ? 'border-indigo-300 bg-indigo-50/60 ring-1 ring-indigo-300'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  2
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1">
                    <span>Review List</span>
                    <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1 py-0.2 rounded font-semibold">
                      {totalItemsCount} items
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {formatCurrency(totalEstimatedCost)} Estimated Total
                  </div>
                </div>
              </button>

              <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />

              {/* Step 3: Refine & Checkout */}
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 transition-colors text-left group cursor-pointer shrink-0"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  3
                </div>
                <div>
                  <div className="text-[11px] font-bold text-emerald-950 flex items-center gap-1 group-hover:text-emerald-800">
                    <span>Refine & Checkout</span>
                    <ShoppingBag className="w-3 h-3 text-emerald-600" />
                  </div>
                  <div className="text-[10px] text-emerald-700">
                    CymbalMart 1-Click Order
                  </div>
                </div>
              </button>
            </div>

            {/* Quick Helper Tip */}
            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                CymbalMart AI aligns portions and budgets across wholesale, supermarket, and decor aisles.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Active Tab Views */}
        {activeTab === 'shopping' && (
          <ShoppingListView
            items={currentPlan.items}
            onToggleItem={handleToggleItem}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onAddItem={handleAddItem}
            onOpenChatWithPrompt={handleOpenChatWithPrompt}
            targetBudget={currentPlan.details.budget}
            guestCount={currentPlan.details.adultCount + currentPlan.details.kidCount}
            onUpdateBudget={handleUpdateBudget}
          />
        )}

        {activeTab === 'calculator' && (
          <DrinkFoodCalculator
            details={currentPlan.details}
            onUpdatePlanMetrics={(drinks, food) =>
              setCurrentPlan((prev) => ({
                ...prev,
                drinksCalc: drinks,
                foodCalc: food,
                updatedAt: new Date().toISOString(),
              }))
            }
            onAddCalculatedItemsToShoppingList={handleAddMultipleItems}
          />
        )}

        {activeTab === 'timeline' && (
          <PartyTimelineView
            timeline={currentPlan.timeline}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onOpenChatWithPrompt={handleOpenChatWithPrompt}
          />
        )}

        {activeTab === 'analytics' && (
          <BudgetAnalytics
            plan={currentPlan}
            onOpenChatWithPrompt={handleOpenChatWithPrompt}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesGallery
            onSelectTemplate={handleSelectTemplate}
            currentPlanId={currentPlan.id}
          />
        )}
      </main>

      {/* Party Setup / Generation Wizard Modal */}
      <PartySetupModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onGeneratePlan={handleGeneratePlan}
        currentDetails={currentPlan.details}
        isGenerating={isGenerating}
      />

      {/* CymbalMart 1-Click Refine & Checkout Modal */}
      <CymbalMartCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        plan={currentPlan}
        onUpdatePlanItem={handleUpdateItem}
      />

      {/* AI Chat Agent Drawer */}
      <AgentChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        plan={currentPlan}
        messages={chatMessages}
        onSendMessage={handleSendMessage}
        onAddItemToPlan={handleAddItem}
        isSending={isSendingChat}
      />

      {/* Export / Print / SMS Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        plan={currentPlan}
      />

      {/* Floating CymbalMart Assistant Chatbot Launcher Button */}
      {!isChatOpen && (
        <aside aria-label="Customer Support" className="fixed bottom-6 right-6 z-40">
          <button
            onClick={() => setIsChatOpen(true)}
            className="group flex items-center gap-3 bg-gradient-to-r from-emerald-600 via-teal-700 to-slate-900 text-white pl-4 pr-5 py-3 rounded-full shadow-xl shadow-emerald-900/25 hover:shadow-2xl hover:scale-105 transition-all duration-200 cursor-pointer border border-emerald-400/30"
            title="Chat with CymbalMart Assistant"
            id="cymbalmart-assistant-floating-btn"
          >
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-white/20 text-white">
              <Bot className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
              </span>
            </div>
            <div className="text-left">
              <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                <span>CymbalMart Assistant</span>
                <span className="text-[9px] bg-emerald-400/20 text-emerald-200 px-1.5 py-0.2 rounded font-semibold border border-emerald-300/30">
                  AI
                </span>
              </div>
              <div className="text-[10px] text-emerald-200">
                Ask recipes, items & advice
              </div>
            </div>
          </button>
        </aside>
      )}
    </div>
  );
}
