import React from 'react';
import { Layers, Users, Clock, DollarSign, ArrowRight, Sparkles, Check } from 'lucide-react';
import { PartyPlan } from '../types';
import { STARTER_PARTY_TEMPLATES } from '../data/templates';
import { formatCurrency } from '../utils/calculator';

interface TemplatesGalleryProps {
  onSelectTemplate: (template: PartyPlan) => void;
  currentPlanId: string;
}

export const TemplatesGallery: React.FC<TemplatesGalleryProps> = ({
  onSelectTemplate,
  currentPlanId,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Curated Party Blueprints</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Instantly load battle-tested party plans with accurate portion formulas, recipes, and shopping lists.
            </p>
          </div>
        </div>
      </div>

      {/* Blueprint Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {STARTER_PARTY_TEMPLATES.map((tpl) => {
          const isCurrent = tpl.id === currentPlanId;
          const totalCost = tpl.items.reduce((s, i) => s + (i.estimatedTotalPrice || 0), 0);

          return (
            <div
              key={tpl.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col justify-between shadow-xs ${
                isCurrent
                  ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div>
                {/* Banner Strip */}
                <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/20 text-white">
                      {tpl.details.occasion}
                    </span>
                    <span className="text-xs font-bold text-amber-300">
                      Budget: {formatCurrency(tpl.details.budget)}
                    </span>
                  </div>
                  <h3 className="text-base font-bold mt-2 text-white line-clamp-1">
                    {tpl.details.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">{tpl.details.theme}</p>
                </div>

                {/* Body Specs */}
                <div className="p-5 space-y-4">
                  {/* Quick stats pills */}
                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">Guests</div>
                      <div className="font-bold text-slate-800">
                        {tpl.details.adultCount + tpl.details.kidCount}
                      </div>
                    </div>
                    <div className="border-x border-slate-200">
                      <div className="text-[10px] text-slate-500 font-medium">Duration</div>
                      <div className="font-bold text-slate-800">{tpl.details.durationHours} hrs</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-medium">Items</div>
                      <div className="font-bold text-slate-800">{tpl.items.length} items</div>
                    </div>
                  </div>

                  {/* Menu preview */}
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Menu Highlights
                    </div>
                    <div className="space-y-1.5">
                      {tpl.menuHighlights?.slice(0, 3).map((h, idx) => (
                        <div key={idx} className="text-xs text-slate-700">
                          <span className="font-semibold text-slate-900">{h.course}: </span>
                          <span className="text-slate-600 line-clamp-1">{h.items.join(', ')}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dietary considerations */}
                  {tpl.details.dietaryRestrictions?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {tpl.details.dietaryRestrictions.map((diet, dIdx) => (
                        <span
                          key={dIdx}
                          className="text-[10px] px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded font-medium"
                        >
                          {diet}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => onSelectTemplate(tpl)}
                  disabled={isCurrent}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-slate-100 text-slate-400 cursor-default'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>Currently Loaded</span>
                    </>
                  ) : (
                    <>
                      <span>Load Blueprint</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
