export type ItemCategory =
  | 'food_produce'
  | 'proteins_meat'
  | 'bakery_dairy'
  | 'beverages_bar'
  | 'decor_theme'
  | 'tableware_supplies'
  | 'entertainment_favors'
  | 'ice_logistics';

export type StoreType =
  | 'cymbalmart_supercenter'
  | 'cymbalmart_express'
  | 'supermarket'
  | 'wholesale_club'
  | 'liquor_store'
  | 'party_store'
  | 'bakery_specialty'
  | 'online_home';

export interface ShoppingItem {
  id: string;
  name: string;
  category: ItemCategory;
  quantity: number;
  unit: string;
  estimatedUnitPrice: number;
  estimatedTotalPrice: number;
  storeType: StoreType;
  notes?: string;
  dietaryTags?: string[];
  checked: boolean;
  isEssential: boolean;
  brandOrSizeRecommendation?: string;
  cymbalmartAisle?: string;
  inStock?: boolean;
}

export interface PartyDetails {
  title: string;
  theme: string;
  occasion: string;
  adultCount: number;
  kidCount: number;
  durationHours: number;
  budget: number;
  venueType: 'indoor_home' | 'backyard' | 'park_outdoor' | 'rented_venue' | 'pool_beach';
  dietaryRestrictions: string[];
  vibe: 'casual' | 'festive_lively' | 'elegant_chic' | 'kid_friendly' | 'themed_costume';
  notes?: string;
}

export interface TimelineTask {
  id: string;
  text: string;
  completed: boolean;
  category?: 'shopping' | 'prep' | 'decor' | 'cooking' | 'host';
}

export interface TimelinePhase {
  id: string;
  timeframe: string;
  title: string;
  tasks: TimelineTask[];
}

export interface DrinkCalculation {
  totalDrinksNeeded: number;
  beersCans: number;
  wineBottles: number;
  liquorBottles750ml: number;
  mixersLiters: number;
  nonAlcoholicLiters: number;
  iceLbs: number;
  notes: string[];
}

export interface FoodPortionCalculation {
  appetizerPiecesTotal: number;
  proteinLbs: number;
  sideDishesLbs: number;
  dessertPortions: number;
  notes: string[];
}

export interface PartyPlan {
  id: string;
  details: PartyDetails;
  items: ShoppingItem[];
  timeline: TimelinePhase[];
  drinksCalc: DrinkCalculation;
  foodCalc: FoodPortionCalculation;
  menuHighlights: {
    course: string;
    items: string[];
  }[];
  expertTips: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AgentChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  quickActions?: {
    label: string;
    actionType: 'apply_changes' | 'add_items' | 'adjust_budget' | 'ask_question';
    payload?: any;
  }[];
  suggestedItems?: Partial<ShoppingItem>[];
  isThinking?: boolean;
}
