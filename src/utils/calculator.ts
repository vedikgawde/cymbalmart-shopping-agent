import { DrinkCalculation, FoodPortionCalculation, ItemCategory, PartyDetails, StoreType } from '../types';

export const CATEGORY_LABELS: Record<ItemCategory, { label: string; icon: string; color: string }> = {
  food_produce: { label: 'Fresh Produce & Fruit', icon: '🥑', color: 'emerald' },
  proteins_meat: { label: 'Proteins, Meats & Deli', icon: '🥩', color: 'rose' },
  bakery_dairy: { label: 'Bakery, Dairy & Cheeses', icon: '🧀', color: 'amber' },
  beverages_bar: { label: 'Drinks, Mixers & Bar', icon: '🍹', color: 'indigo' },
  decor_theme: { label: 'Decorations & Atmosphere', icon: '🎈', color: 'purple' },
  tableware_supplies: { label: 'Tableware & Cutlery', icon: '🍽️', color: 'blue' },
  entertainment_favors: { label: 'Games, Music & Favors', icon: '🎲', color: 'pink' },
  ice_logistics: { label: 'Ice, Coolers & Supplies', icon: '🧊', color: 'cyan' },
};

export const STORE_LABELS: Record<StoreType, { label: string; badge: string }> = {
  cymbalmart_supercenter: { label: 'CymbalMart Supercenter', badge: 'bg-emerald-50 text-emerald-800 border-emerald-300' },
  cymbalmart_express: { label: 'CymbalMart Express 1-Hr', badge: 'bg-indigo-50 text-indigo-800 border-indigo-300' },
  supermarket: { label: 'CymbalMart Grocery & Fresh', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  wholesale_club: { label: 'Wholesale Club (Costco/Sam\'s)', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  liquor_store: { label: 'Beverage & Spirits Depot', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  party_store: { label: 'CymbalMart Party & Decor', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  bakery_specialty: { label: 'CymbalMart Bakery & Deli', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  online_home: { label: 'Online / Have at Home', badge: 'bg-slate-50 text-slate-700 border-slate-200' },
};

/**
 * Calculates standard party beverage metrics based on catering standards:
 * - 2 drinks in the 1st hour, 1 drink per hour after
 * - Standard split: 40% Beer, 35% Wine (5 glasses/bottle), 25% Liquor (16 shots/750ml bottle)
 * - Non-alcoholic: 1 drink per child per hour + 1 NA drink per adult
 * - Ice: 1.5 lbs per adult (2 lbs for backyard/summer outdoor)
 */
export function calculatePartyDrinks(
  adults: number,
  kids: number,
  hours: number,
  venueType: PartyDetails['venueType']
): DrinkCalculation {
  const safeAdults = Math.max(1, adults);
  const safeKids = Math.max(0, kids);
  const safeHours = Math.max(1, hours);

  // Standard calculation: 2 drinks first hour + 1 per subsequent hour
  const drinksPerAdult = 2 + (safeHours - 1) * 1;
  const totalAdultDrinks = safeAdults * drinksPerAdult;

  // Beverage distribution
  const beerDrinks = Math.round(totalAdultDrinks * 0.4);
  const wineGlasses = Math.round(totalAdultDrinks * 0.35);
  const cocktailDrinks = Math.round(totalAdultDrinks * 0.25);

  const wineBottles = Math.ceil(wineGlasses / 5); // 5 glasses per 750ml
  const liquorBottles750ml = Math.max(1, Math.ceil(cocktailDrinks / 15)); // ~15-16 drinks per 750ml with 1.5oz pour
  const beersCans = beerDrinks;

  // Mixers: roughly 3-4 oz per cocktail drink = ~1 liter per 10 cocktails + tonics/sodas
  const mixersLiters = Math.ceil((cocktailDrinks * 4) / 33.8) + 2;

  // Non-alcoholic drinks (kids + adult hydration)
  const naDrinksPerKid = Math.ceil(safeHours * 1.2);
  const totalNaDrinks = safeKids * naDrinksPerKid + safeAdults * 2;
  const nonAlcoholicLiters = Math.max(2, Math.ceil((totalNaDrinks * 10) / 33.8)); // 10 oz per drink

  // Ice calculation: 1.5 lbs/person, or 2.0 lbs for outdoor/pool
  const icePerPerson = venueType === 'backyard' || venueType === 'pool_beach' || venueType === 'park_outdoor' ? 2.0 : 1.5;
  const iceLbs = Math.max(10, Math.ceil((safeAdults + safeKids) * icePerPerson));

  return {
    totalDrinksNeeded: totalAdultDrinks + totalNaDrinks,
    beersCans,
    wineBottles,
    liquorBottles750ml,
    mixersLiters,
    nonAlcoholicLiters,
    iceLbs,
    notes: [
      `Estimated based on ${safeAdults} adults for ${safeHours} hours (${drinksPerAdult} drinks/adult).`,
      `Includes non-alcoholic sodas/sparkling waters for ${safeKids} kids & hydration for all guests.`,
      `Ice calculation includes beverage ice and cooler chilling capacity.`,
    ],
  };
}

/**
 * Calculates catering food portions:
 */
export function calculateFoodPortions(
  adults: number,
  kids: number,
  hours: number,
  vibe: PartyDetails['vibe']
): FoodPortionCalculation {
  const totalGuests = adults + kids * 0.7; // Kids eat roughly 70% portion
  const isHeavyCocktail = vibe === 'festive_lively' || vibe === 'casual';

  // 6-8 appetizers for regular meal, 12-14 for cocktail-only
  const appetizersPerGuest = hours <= 2 ? 6 : isHeavyCocktail ? 10 : 8;
  const appetizerPiecesTotal = Math.round(totalGuests * appetizersPerGuest);

  // 0.5 lb (8 oz) cooked protein per person
  const proteinLbs = Math.round(totalGuests * 0.5 * 10) / 10;

  // 0.4 lb sides per person
  const sideDishesLbs = Math.round(totalGuests * 0.4 * 10) / 10;

  // 1.25 dessert portions per person
  const dessertPortions = Math.ceil(totalGuests * 1.25);

  return {
    appetizerPiecesTotal,
    proteinLbs,
    sideDishesLbs,
    dessertPortions,
    notes: [
      `Appetizers: ~${appetizersPerGuest} pieces per person for a ${hours}-hour event.`,
      `Main protein: ~0.5 lb per guest cooked weight.`,
      `Sides & salads: ~0.4 lb per guest.`,
    ],
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
