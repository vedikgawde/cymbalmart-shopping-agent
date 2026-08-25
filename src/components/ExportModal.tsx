import React, { useState } from 'react';
import {
  Download,
  X,
  Printer,
  Copy,
  Check,
  FileText,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { PartyPlan, StoreType } from '../types';
import { STORE_LABELS, CATEGORY_LABELS, formatCurrency } from '../utils/calculator';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
}

export const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, plan }) => {
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [formatTab, setFormatTab] = useState<'store_text' | 'markdown' | 'print'>('store_text');

  if (!isOpen) return null;

  const totalCost = plan.items.reduce((s, i) => s + (i.estimatedTotalPrice || 0), 0);

  // Group items by store for texting
  const storesPresent = Array.from(new Set(plan.items.map((i) => i.storeType))) as StoreType[];

  // Generate Mobile SMS Text
  const generateStoreSMS = () => {
    let text = `🎉 Party Shopping List: ${plan.details.title}\n`;
    text += `Guests: ${plan.details.adultCount + plan.details.kidCount} | Estimated Total: ${formatCurrency(totalCost)}\n\n`;

    storesPresent.forEach((st) => {
      const storeLabel = STORE_LABELS[st]?.label || st;
      const storeItems = plan.items.filter((i) => i.storeType === st);
      if (storeItems.length === 0) return;

      text += `📍 ${storeLabel.toUpperCase()}:\n`;
      storeItems.forEach((item) => {
        const checkMark = item.checked ? '✓' : '•';
        text += `${checkMark} ${item.name} (${item.quantity} ${item.unit}) - ${formatCurrency(item.estimatedTotalPrice)}\n`;
        if (item.notes) text += `   Note: ${item.notes}\n`;
      });
      text += `\n`;
    });

    return text;
  };

  // Generate Markdown Text
  const generateMarkdown = () => {
    let md = `# Party Shopping Plan: ${plan.details.title}\n\n`;
    md += `**Theme**: ${plan.details.theme}\n`;
    md += `**Headcount**: ${plan.details.adultCount} Adults, ${plan.details.kidCount} Kids (${plan.details.durationHours} Hours)\n`;
    md += `**Target Budget**: ${formatCurrency(plan.details.budget)} | **Estimated Total**: ${formatCurrency(totalCost)}\n\n`;

    md += `## Shopping Checklist\n\n`;
    storesPresent.forEach((st) => {
      const storeLabel = STORE_LABELS[st]?.label || st;
      const storeItems = plan.items.filter((i) => i.storeType === st);
      md += `### ${storeLabel}\n`;
      storeItems.forEach((item) => {
        md += `- [${item.checked ? 'x' : ' '}] **${item.name}** — ${item.quantity} ${item.unit} (~${formatCurrency(item.estimatedTotalPrice)})\n`;
        if (item.notes) md += `  - *Notes: ${item.notes}*\n`;
      });
      md += `\n`;
    });

    if (plan.menuHighlights && plan.menuHighlights.length > 0) {
      md += `## Menu Highlights\n`;
      plan.menuHighlights.forEach((m) => {
        md += `- **${m.course}**: ${m.items.join(', ')}\n`;
      });
      md += `\n`;
    }

    if (plan.expertTips && plan.expertTips.length > 0) {
      md += `## Host Tips\n`;
      plan.expertTips.forEach((tip) => {
        md += `- ${tip}\n`;
      });
    }

    return md;
  };

  const handleCopyText = (content: string, type: string) => {
    navigator.clipboard.writeText(content);
    setCopyFeedback(type);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Download className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-base">Export & Share Shopping Plan</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Format Selector */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex gap-2">
          <button
            onClick={() => setFormatTab('store_text')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              formatTab === 'store_text'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Store SMS / Notes Format</span>
          </button>

          <button
            onClick={() => setFormatTab('markdown')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              formatTab === 'markdown'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Markdown Document</span>
          </button>

          <button
            onClick={() => setFormatTab('print')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              formatTab === 'print'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Printable Sheet</span>
          </button>
        </div>

        {/* Content Box */}
        <div className="p-6">
          {formatTab === 'store_text' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Organized by store for delegating shopping runs or texting partners:</span>
                <button
                  onClick={() => handleCopyText(generateStoreSMS(), 'store_text')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  {copyFeedback === 'store_text' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy to Clipboard</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                readOnly
                rows={12}
                value={generateStoreSMS()}
                className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl select-all focus:outline-none"
              />
            </div>
          )}

          {formatTab === 'markdown' && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Standard Markdown format for Notion, Obsidian, Google Docs, or GitHub:</span>
                <button
                  onClick={() => handleCopyText(generateMarkdown(), 'markdown')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  {copyFeedback === 'markdown' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Markdown</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                readOnly
                rows={12}
                value={generateMarkdown()}
                className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-200 rounded-xl select-all focus:outline-none"
              />
            </div>
          )}

          {formatTab === 'print' && (
            <div className="space-y-4 text-center py-6">
              <Printer className="w-12 h-12 text-indigo-600 mx-auto" />
              <div>
                <h4 className="text-sm font-bold text-slate-900">Printable Shopping & Host Sheet</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Click the button below to print a clean, high-contrast, store-categorized shopping checklist.
                </p>
              </div>
              <button
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Open Print Dialog</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
