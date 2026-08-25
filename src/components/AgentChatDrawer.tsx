import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Plus,
  Check,
  Bot,
  User,
  ShoppingBag,
  Lightbulb,
  ArrowRight,
  Loader2,
  DollarSign,
} from 'lucide-react';
import { AgentChatMessage, PartyPlan, ShoppingItem } from '../types';
import { CATEGORY_LABELS, STORE_LABELS, formatCurrency } from '../utils/calculator';

interface AgentChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  messages: AgentChatMessage[];
  onSendMessage: (messageText: string) => Promise<void>;
  onAddItemToPlan: (item: Omit<ShoppingItem, 'id'>) => void;
  isSending: boolean;
}

const QUICK_PROMPTS = [
  '🍹 Suggest a signature punch or mocktail',
  '💰 How can I trim $30 from our budget?',
  '🧀 Add gluten-free or vegan substitutions',
  '🏬 Where can I find items in CymbalMart aisles?',
  '🎲 Recommend 3 quick party icebreaker games',
  '🧊 Double check my ice and beverage math',
];

export const AgentChatDrawer: React.FC<AgentChatDrawerProps> = ({
  isOpen,
  onClose,
  plan,
  messages,
  onSendMessage,
  onAddItemToPlan,
  isSending,
}) => {
  const [inputText, setInputText] = useState('');
  const [addedItemIds, setAddedItemIds] = useState<Record<string, boolean>>({});
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending) return;
    const msg = inputText.trim();
    setInputText('');
    await onSendMessage(msg);
  };

  const handlePromptClick = async (prompt: string) => {
    if (isSending) return;
    await onSendMessage(prompt);
  };

  const handleAddSuggestedItem = (item: Partial<ShoppingItem>, key: string) => {
    onAddItemToPlan({
      name: item.name || 'Suggested Item',
      category: item.category || 'food_produce',
      quantity: Number(item.quantity) || 1,
      unit: item.unit || 'pack',
      estimatedUnitPrice: Number(item.estimatedUnitPrice) || 4.99,
      estimatedTotalPrice: Number(item.estimatedTotalPrice) || Number(item.estimatedUnitPrice || 4.99),
      storeType: item.storeType || 'supermarket',
      notes: item.notes || 'Added by CymbalMart Assistant recommendation',
      dietaryTags: item.dietaryTags || [],
      checked: false,
      isEssential: item.isEssential ?? true,
    });
    setAddedItemIds((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] md:w-[480px] bg-white shadow-2xl border-l border-slate-200 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Drawer Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-md text-white">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">
                CymbalMart Assistant
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Customer support, item recommendations, and catering guidance
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                  isUser
                    ? 'bg-slate-900 text-white'
                    : 'bg-emerald-600 text-white shadow-2xs'
                }`}
              >
                {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[85%] space-y-2`}>
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? 'bg-slate-900 text-white rounded-tr-xs'
                      : 'bg-white text-slate-800 border border-slate-200 shadow-2xs rounded-tl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                {/* Suggested Items as Clickable Proposal Cards */}
                {msg.suggestedItems && msg.suggestedItems.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <ShoppingBag className="w-3 h-3 text-emerald-600" />
                      <span>CymbalMart Recommended Items:</span>
                    </div>

                    {msg.suggestedItems.map((item, iIdx) => {
                      const itemKey = `${msg.id}-${iIdx}`;
                      const isAdded = addedItemIds[itemKey];
                      const storeLabel =
                        STORE_LABELS[item.storeType as keyof typeof STORE_LABELS]?.label ||
                        item.storeType ||
                        'CymbalMart';

                      return (
                        <div
                          key={iIdx}
                          className="bg-white p-2.5 rounded-xl border border-emerald-100 shadow-2xs flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-900 truncate">{item.name}</div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                              <span>
                                {item.quantity} {item.unit}
                              </span>
                              <span>•</span>
                              <span className="font-bold text-slate-700">
                                ~{formatCurrency(item.estimatedTotalPrice || item.estimatedUnitPrice || 0)}
                              </span>
                              <span>•</span>
                              <span className="text-emerald-700 truncate">{storeLabel}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddSuggestedItem(item, itemKey)}
                            disabled={isAdded}
                            className={`shrink-0 px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer ${
                              isAdded
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-600" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>Add to Cart</span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Quick Action follow-up chips */}
                {msg.quickActions && msg.quickActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {msg.quickActions.map((qa, qIdx) => (
                      <button
                        key={qIdx}
                        onClick={() => handlePromptClick(qa.label)}
                        className="text-[11px] font-medium px-2 py-1 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200 hover:border-emerald-300 rounded-lg transition-colors cursor-pointer"
                      >
                        ⚡ {qa.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2.5 text-xs text-slate-500 bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs w-fit">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>CymbalMart Assistant is typing...</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Fast Prompts */}
      <div className="bg-white border-t border-slate-200 px-3 py-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          {QUICK_PROMPTS.map((prompt, pIdx) => (
            <button
              key={pIdx}
              onClick={() => handlePromptClick(prompt)}
              disabled={isSending}
              className="text-[11px] font-medium px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask CymbalMart Assistant for recipe ideas, items, dietary swaps, or advice..."
          className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center shadow-xs"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
