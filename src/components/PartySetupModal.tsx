import React, { useState } from 'react';
import { Sparkles, X, Users, Clock, DollarSign, MapPin, Tag, Utensils, Heart, Check, Loader2 } from 'lucide-react';
import { PartyDetails } from '../types';

interface PartySetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGeneratePlan: (prompt: string, details: PartyDetails) => Promise<void>;
  currentDetails: PartyDetails;
  isGenerating: boolean;
}

const COMMON_DIETARY = [
  'Vegetarian Options',
  'Vegan Options',
  'Gluten-Free',
  'Nut-Free Safe',
  'Dairy-Free',
  'Halal Friendly',
  'Kosher Friendly',
  'Low Carb / Keto',
];

const VIBE_OPTIONS: { id: PartyDetails['vibe']; label: string; desc: string }[] = [
  { id: 'casual', label: 'Casual & Relaxed', desc: 'Chill backyard, potluck, or effortless hangout' },
  { id: 'festive_lively', label: 'Festive & Energetic', desc: 'Upbeat music, signature drinks, vibrant party energy' },
  { id: 'elegant_chic', label: 'Elegant & Sophisticated', desc: 'Cocktail hour, plated courses, artisan charcuterie' },
  { id: 'kid_friendly', label: 'Family & Kid Friendly', desc: 'Games, juice stations, easy finger food & treats' },
  { id: 'themed_costume', label: 'Immersive / Themed', desc: 'Costumes, decade retro, tiki, or cinema decor' },
];

const VENUE_OPTIONS: { id: PartyDetails['venueType']; label: string }[] = [
  { id: 'indoor_home', label: 'Home / Living Room / Apartment' },
  { id: 'backyard', label: 'Backyard / Patio / Deck' },
  { id: 'park_outdoor', label: 'Public Park / Beach / Outdoor Pavilion' },
  { id: 'rented_venue', label: 'Rented Event Hall / Club House' },
  { id: 'pool_beach', label: 'Poolside / Waterfront' },
];

export const PartySetupModal: React.FC<PartySetupModalProps> = ({
  isOpen,
  onClose,
  onGeneratePlan,
  currentDetails,
  isGenerating,
}) => {
  const [details, setDetails] = useState<PartyDetails>({ ...currentDetails });
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [quickIdea, setQuickIdea] = useState<string>('');

  if (!isOpen) return null;

  const toggleDietary = (item: string) => {
    setDetails((prev) => {
      const exists = prev.dietaryRestrictions.includes(item);
      return {
        ...prev,
        dietaryRestrictions: exists
          ? prev.dietaryRestrictions.filter((d) => d !== item)
          : [...prev.dietaryRestrictions, item],
      };
    });
  };

  const handleApplyQuickIdea = (ideaTitle: string, ideaTheme: string, promptText: string) => {
    setQuickIdea(ideaTitle);
    setDetails((prev) => ({
      ...prev,
      title: ideaTitle,
      theme: ideaTheme,
    }));
    setCustomPrompt(promptText);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onGeneratePlan(customPrompt, details);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Party Planner & Shopping Wizard</h2>
              <p className="text-xs text-slate-300">
                Let AI calculate shopping quantities, recipes, bar specs & budget
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isGenerating}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Inspiration Pills */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            ✨ Quick Party Starters
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                handleApplyQuickIdea(
                  'Taco & Tequila Sunset Fiesta',
                  'Fresh Street Tacos, Guacamole Bar & Craft Margaritas',
                  'Make a vibrant taco fiesta for 18 adults with slow cooker carnitas, cilantro-lime chicken, scratch guacamole bar, and batch spicy margaritas.'
                )
              }
              className="text-xs font-medium px-2.5 py-1 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300 rounded-lg transition-colors cursor-pointer"
            >
              🌮 Taco & Margarita Fiesta
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyQuickIdea(
                  'Twilight Wine & Grazing Table',
                  'Artisan Charcuterie, French Baguettes & Natural Wine',
                  'Plan an elegant wine and charcuterie soirée for 12 with artisan cheeses, cured meats, truffle honey, and signature French 75 cocktails.'
                )
              }
              className="text-xs font-medium px-2.5 py-1 bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-800 border border-slate-200 hover:border-rose-300 rounded-lg transition-colors cursor-pointer"
            >
              🍷 Wine & Charcuterie Soirée
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyQuickIdea(
                  'Backyard BBQ & Yard Games',
                  'Smoked Pulled Pork, Craft Beers & S’mores Firepit',
                  'Create a backyard BBQ cookout for 25 people with pulled pork sliders, grilled corn, craft beer selection, and DIY s’mores bar for kids.'
                )
              }
              className="text-xs font-medium px-2.5 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 rounded-lg transition-colors cursor-pointer"
            >
              🍔 Smoked BBQ & Yard Games
            </button>
            <button
              type="button"
              onClick={() =>
                handleApplyQuickIdea(
                  'Retro Game Night & Pizza Bar',
                  'Gourmet Flatbreads, Craft Sodas & Snack Flights',
                  'Plan a fun, low-stress game night for 10 friends with artisan pizza ingredients, pretzel bites with beer cheese, craft beers and board games.'
                )
              }
              className="text-xs font-medium px-2.5 py-1 bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 border border-slate-200 hover:border-indigo-300 rounded-lg transition-colors cursor-pointer"
            >
              🍕 Game Night & Craft Beer
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Party Title & Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Party Title
              </label>
              <input
                type="text"
                required
                value={details.title}
                onChange={(e) => setDetails({ ...details, title: e.target.value })}
                placeholder="e.g. Maya's 30th Birthday Bash"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Theme / Culinary Concept
              </label>
              <input
                type="text"
                value={details.theme}
                onChange={(e) => setDetails({ ...details, theme: e.target.value })}
                placeholder="e.g. Mediterranean Mezze & Spritz Bar"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Guest Breakdown & Duration & Budget */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-indigo-600" />
                Adults (21+)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={details.adultCount}
                onChange={(e) => setDetails({ ...details, adultCount: Math.max(1, parseInt(e.target.value) || 1) })}
                className="w-full px-3 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                Kids / Minors
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={details.kidCount}
                onChange={(e) => setDetails({ ...details, kidCount: Math.max(0, parseInt(e.target.value) || 0) })}
                className="w-full px-3 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Duration (Hours)
              </label>
              <input
                type="number"
                min={1}
                max={12}
                step={0.5}
                value={details.durationHours}
                onChange={(e) => setDetails({ ...details, durationHours: Math.max(1, parseFloat(e.target.value) || 3) })}
                className="w-full px-3 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                Target Budget ($)
              </label>
              <input
                type="number"
                min={50}
                max={10000}
                step={10}
                value={details.budget}
                onChange={(e) => setDetails({ ...details, budget: Math.max(20, parseInt(e.target.value) || 200) })}
                className="w-full px-3 py-1.5 text-sm font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Vibe Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Atmosphere & Vibe
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VIBE_OPTIONS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setDetails({ ...details, vibe: v.id })}
                  className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                    details.vibe === v.id
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{v.label}</span>
                    {details.vibe === v.id && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{v.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Venue Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              Venue Type
            </label>
            <select
              value={details.venueType}
              onChange={(e) => setDetails({ ...details, venueType: e.target.value as any })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              {VENUE_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Dietary Restrictions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <Utensils className="w-3.5 h-3.5 text-slate-500" />
              Dietary Considerations & Options
            </label>
            <div className="flex flex-wrap gap-1.5">
              {COMMON_DIETARY.map((diet) => {
                const isSelected = details.dietaryRestrictions.includes(diet);
                return (
                  <button
                    key={diet}
                    type="button"
                    onClick={() => toggleDietary(diet)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-rose-50 border-rose-300 text-rose-800 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {diet}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom AI Prompt / Instructions */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              Special Requests or AI Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="e.g. Include signature lavender gin cocktail, make 1/3 of the tacos vegetarian, recommend cheap bulk store options..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-rose-600 to-amber-600 hover:opacity-95 rounded-xl shadow-md shadow-indigo-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating AI Shopping Blueprint...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Full Party Plan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
