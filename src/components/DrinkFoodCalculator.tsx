import React, { useState } from 'react';
import {
  Wine,
  Beer,
  GlassWater,
  Snowflake,
  Utensils,
  Clock,
  Users,
  Sparkles,
  Info,
  Check,
  Plus,
} from 'lucide-react';
import { DrinkCalculation, FoodPortionCalculation, PartyDetails, ShoppingItem } from '../types';
import { calculatePartyDrinks, calculateFoodPortions } from '../utils/calculator';

interface DrinkFoodCalculatorProps {
  details: PartyDetails;
  onUpdatePlanMetrics: (drinks: DrinkCalculation, food: FoodPortionCalculation) => void;
  onAddCalculatedItemsToShoppingList: (items: Omit<ShoppingItem, 'id'>[]) => void;
}

export const DrinkFoodCalculator: React.FC<DrinkFoodCalculatorProps> = ({
  details,
  onUpdatePlanMetrics,
  onAddCalculatedItemsToShoppingList,
}) => {
  const [adults, setAdults] = useState<number>(details.adultCount || 12);
  const [kids, setKids] = useState<number>(details.kidCount || 0);
  const [hours, setHours] = useState<number>(details.durationHours || 3);
  const [venue, setVenue] = useState<PartyDetails['venueType']>(details.venueType || 'indoor_home');

  // Custom Drink Preferences (Percentages summing to 100)
  const [beerRatio, setBeerRatio] = useState<number>(40);
  const [wineRatio, setWineRatio] = useState<number>(35);
  const [liquorRatio, setLiquorRatio] = useState<number>(25);
  const [syncedFeedback, setSyncedFeedback] = useState<boolean>(false);

  // Computed calculations
  const totalDrinksAdult = adults * (2 + Math.max(0, hours - 1) * 1);
  const safeSumRatio = Math.max(1, beerRatio + wineRatio + liquorRatio);

  const beersCount = Math.round((totalDrinksAdult * beerRatio) / safeSumRatio);
  const wineGlasses = Math.round((totalDrinksAdult * wineRatio) / safeSumRatio);
  const cocktailDrinks = Math.round((totalDrinksAdult * liquorRatio) / safeSumRatio);

  const wineBottles = Math.ceil(wineGlasses / 5);
  const liquorBottles750ml = Math.max(1, Math.ceil(cocktailDrinks / 15));
  const mixersLiters = Math.ceil((cocktailDrinks * 4) / 33.8) + 2;

  const naDrinksTotal = kids * Math.ceil(hours * 1.2) + adults * 2;
  const naLiters = Math.max(2, Math.ceil((naDrinksTotal * 10) / 33.8));

  const isOutdoor = venue === 'backyard' || venue === 'pool_beach' || venue === 'park_outdoor';
  const iceLbs = Math.max(10, Math.ceil((adults + kids) * (isOutdoor ? 2.0 : 1.5)));

  // Food Portion Math
  const foodPortions = calculateFoodPortions(adults, kids, hours, details.vibe);

  const handleSyncToShoppingList = () => {
    const newItems: Omit<ShoppingItem, 'id'>[] = [
      {
        name: `Craft Beer & Seltzer Selection (${beersCount} cans/bottles)`,
        category: 'beverages_bar',
        quantity: Math.ceil(beersCount / 12),
        unit: '12-packs',
        estimatedUnitPrice: 18.99,
        estimatedTotalPrice: Math.ceil(beersCount / 12) * 18.99,
        storeType: 'supermarket',
        notes: `Calculated for ${adults} adults across ${hours} hours`,
        checked: false,
        isEssential: true,
      },
      {
        name: `Red & White Wine (${wineBottles} bottles / ~${wineGlasses} glasses)`,
        category: 'beverages_bar',
        quantity: wineBottles,
        unit: '750ml bottles',
        estimatedUnitPrice: 14.50,
        estimatedTotalPrice: wineBottles * 14.50,
        storeType: 'liquor_store',
        notes: 'Balanced mix of crisp white, Pinot Noir, or sparkling',
        checked: false,
        isEssential: true,
      },
      {
        name: `Spirits & Cocktail Mixers (${liquorBottles750ml} bottles + ${mixersLiters}L mixers)`,
        category: 'beverages_bar',
        quantity: liquorBottles750ml,
        unit: 'bottles (750ml)',
        estimatedUnitPrice: 26.99,
        estimatedTotalPrice: liquorBottles750ml * 26.99,
        storeType: 'liquor_store',
        notes: 'Vodka, Gin, Tequila or Bourbon + Tonics/Sodas',
        checked: false,
        isEssential: false,
      },
      {
        name: `Party Ice Bags (${iceLbs} lbs total)`,
        category: 'ice_logistics',
        quantity: Math.ceil(iceLbs / 10),
        unit: '10-lb bags',
        estimatedUnitPrice: 3.50,
        estimatedTotalPrice: Math.ceil(iceLbs / 10) * 3.50,
        storeType: 'supermarket',
        notes: `${isOutdoor ? 'Outdoor summer weather rate (2 lbs/person)' : 'Standard indoor rate (1.5 lbs/person)'}`,
        checked: false,
        isEssential: true,
      },
    ];

    onAddCalculatedItemsToShoppingList(newItems);
    setSyncedFeedback(true);
    setTimeout(() => setSyncedFeedback(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Catering & Beverage Ratio Calculator</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Industry Catering Standard
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Based on professional catering algorithms (2 drinks 1st hr + 1 drink/hr after, 1.5–2 lbs ice/person).
            </p>
          </div>

          <button
            onClick={handleSyncToShoppingList}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            {syncedFeedback ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Added to Shopping List!</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Sync Beverage Math to Shopping List</span>
              </>
            )}
          </button>
        </div>

        {/* Live Simulator Controls */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-600" />
              Adult Drinkers ({adults})
            </label>
            <input
              type="range"
              min={2}
              max={80}
              value={adults}
              onChange={(e) => setAdults(parseInt(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <GlassWater className="w-3.5 h-3.5 text-rose-500" />
              Kids / Non-Drinkers ({kids})
            </label>
            <input
              type="range"
              min={0}
              max={40}
              value={kids}
              onChange={(e) => setKids(parseInt(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              Party Duration ({hours} hrs)
            </label>
            <input
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={hours}
              onChange={(e) => setHours(parseFloat(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Snowflake className="w-3.5 h-3.5 text-cyan-600" />
              Environment
            </label>
            <select
              value={venue}
              onChange={(e) => setVenue(e.target.value as any)}
              className="w-full px-2.5 py-1 text-xs border border-slate-300 rounded-lg bg-white font-medium"
            >
              <option value="indoor_home">Indoor (1.5 lbs ice/person)</option>
              <option value="backyard">Backyard (2.0 lbs ice/person)</option>
              <option value="pool_beach">Pool / Beach (2.0 lbs ice/person)</option>
              <option value="park_outdoor">Park / Picnic (2.0 lbs ice/person)</option>
            </select>
          </div>
        </div>

        {/* Beverage Split Sliders */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>🍺 Beer & Seltzers</span>
              <span className="text-indigo-600">{beerRatio}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={beerRatio}
              onChange={(e) => setBeerRatio(parseInt(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>🍷 Wine & Sparkling</span>
              <span className="text-rose-600">{wineRatio}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={wineRatio}
              onChange={(e) => setWineRatio(parseInt(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
              <span>🍸 Spirits & Cocktails</span>
              <span className="text-amber-600">{liquorRatio}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={liquorRatio}
              onChange={(e) => setLiquorRatio(parseInt(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Beverage Breakdown Cards */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
          <Wine className="w-4 h-4 text-indigo-600" />
          <span>Beverage Specs for {adults + kids} Guests ({hours} Hours)</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Beer */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🍺</div>
            <div className="text-xl font-extrabold text-slate-900">{beersCount}</div>
            <div className="text-xs font-semibold text-slate-600">Beers / Cans</div>
            <div className="text-[10px] text-slate-400 mt-1">
              ~{Math.ceil(beersCount / 12)} twelve-packs
            </div>
          </div>

          {/* Wine */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🍷</div>
            <div className="text-xl font-extrabold text-slate-900">{wineBottles}</div>
            <div className="text-xs font-semibold text-slate-600">Wine Bottles</div>
            <div className="text-[10px] text-slate-400 mt-1">
              ~{wineGlasses} glasses (750ml)
            </div>
          </div>

          {/* Spirits */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🍸</div>
            <div className="text-xl font-extrabold text-slate-900">{liquorBottles750ml}</div>
            <div className="text-xs font-semibold text-slate-600">Liquor Bottles</div>
            <div className="text-[10px] text-slate-400 mt-1">
              ~{cocktailDrinks} craft cocktails
            </div>
          </div>

          {/* Mixers */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🍋</div>
            <div className="text-xl font-extrabold text-slate-900">{mixersLiters}L</div>
            <div className="text-xs font-semibold text-slate-600">Mixers & Tonics</div>
            <div className="text-[10px] text-slate-400 mt-1">
              Club soda, tonic, juices
            </div>
          </div>

          {/* Non-Alcoholic */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🧃</div>
            <div className="text-xl font-extrabold text-slate-900">{naLiters}L</div>
            <div className="text-xs font-semibold text-slate-600">Non-Alcoholic</div>
            <div className="text-[10px] text-slate-400 mt-1">
              Sodas, juices & water
            </div>
          </div>

          {/* Ice */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
            <div className="text-2xl mb-1">🧊</div>
            <div className="text-xl font-extrabold text-cyan-600">{iceLbs} lbs</div>
            <div className="text-xs font-semibold text-slate-600">Ice Needed</div>
            <div className="text-[10px] text-slate-400 mt-1">
              ~{Math.ceil(iceLbs / 10)} ten-lb bags
            </div>
          </div>
        </div>
      </div>

      {/* Food Portion Benchmarks */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-1.5">
          <Utensils className="w-4 h-4 text-rose-500" />
          <span>Food Portion Recommendations</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-rose-50/60 border border-rose-100 p-3.5 rounded-xl">
            <div className="text-[11px] font-semibold text-rose-800">Appetizers / Finger Food</div>
            <div className="text-xl font-bold text-rose-950 mt-1">{foodPortions.appetizerPiecesTotal} pieces</div>
            <div className="text-[10px] text-rose-700/80 mt-0.5">~6-8 pieces per guest</div>
          </div>

          <div className="bg-amber-50/60 border border-amber-100 p-3.5 rounded-xl">
            <div className="text-[11px] font-semibold text-amber-800">Main Protein (Cooked)</div>
            <div className="text-xl font-bold text-amber-950 mt-1">{foodPortions.proteinLbs} lbs</div>
            <div className="text-[10px] text-amber-700/80 mt-0.5">~0.5 lb (8 oz) per adult</div>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-100 p-3.5 rounded-xl">
            <div className="text-[11px] font-semibold text-emerald-800">Sides, Salads & Bread</div>
            <div className="text-xl font-bold text-emerald-950 mt-1">{foodPortions.sideDishesLbs} lbs</div>
            <div className="text-[10px] text-emerald-700/80 mt-0.5">~0.4 lb per guest</div>
          </div>

          <div className="bg-indigo-50/60 border border-indigo-100 p-3.5 rounded-xl">
            <div className="text-[11px] font-semibold text-indigo-800">Desserts / Sweets</div>
            <div className="text-xl font-bold text-indigo-950 mt-1">{foodPortions.dessertPortions} portions</div>
            <div className="text-[10px] text-indigo-700/80 mt-0.5">~1.25 servings per guest</div>
          </div>
        </div>
      </div>
    </div>
  );
};
