import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { calculatePartyDrinks, calculateFoodPortions } from "./src/utils/calculator.ts";

dotenv.config();

let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      geminiConfigured: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString(),
    });
  });

  // API Route: Generate Complete Party Shopping & Planning Blueprint
  app.post("/api/party/generate-plan", async (req, res) => {
    try {
      const { userPrompt, details } = req.body;
      const ai = getGenAI();

      const adults = Number(details?.adultCount) || 12;
      const kids = Number(details?.kidCount) || 0;
      const hours = Number(details?.durationHours) || 3;
      const budget = Number(details?.budget) || 250;
      const venueType = details?.venueType || 'indoor_home';
      const vibe = details?.vibe || 'festive_lively';

      const drinksCalc = calculatePartyDrinks(adults, kids, hours, venueType);
      const foodCalc = calculateFoodPortions(adults, kids, hours, vibe);

      if (!ai) {
        // High-grade dynamic plan generator fallback if no API key
        return res.json(createFallbackPlan(userPrompt, details, drinksCalc, foodCalc));
      }

      const promptText = `
You are an elite, Michelin-trained event caterer and master party planning shopping agent.
Create a comprehensive, meticulous, and realistic party shopping plan based on the following input:

User request: "${userPrompt || 'Plan an amazing memorable party'}"
Event Details:
- Title / Theme: ${details?.title || 'Custom Celebration'} (${details?.theme || 'Curated Party'})
- Occasion: ${details?.occasion || 'Party Gathering'}
- Guest Headcount: ${adults} Adults, ${kids} Children
- Duration: ${hours} Hours
- Venue: ${venueType}
- Target Budget: $${budget}
- Dietary Restrictions: ${Array.isArray(details?.dietaryRestrictions) ? details.dietaryRestrictions.join(', ') : 'None specified'}
- Desired Vibe: ${vibe}
- Extra Notes: ${details?.notes || 'None'}

Provide:
1. A categorized shopping item list with realistic estimated unit prices (USD), exact quantities, standard store aisles, and dietary tags. Total sum should be close to or under the target budget ($${budget}).
   Categories to use: food_produce, proteins_meat, bakery_dairy, beverages_bar, decor_theme, tableware_supplies, entertainment_favors, ice_logistics.
   Store types to use: supermarket, wholesale_club, liquor_store, party_store, bakery_specialty, online_home.
2. Menu Highlights broken down by courses (e.g. Starters, Main Course, Beverages, Dessert).
3. A practical step-by-step master timeline with specific timeframe phases (e.g. "3 Days Before", "1 Day Before", "Party Day Morning", "1 Hour Before Guest Arrival") with actionable checklist tasks.
4. 3-4 professional host tips for flawless execution and zero-stress hosting.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: promptText,
        config: {
          systemInstruction: "You are the Party Planner Shopping Agent. Always output accurate, realistic shopping items, portion sizes, prices in USD, and practical event host advice in structured JSON format.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              theme: { type: Type.STRING },
              occasion: { type: Type.STRING },
              summary: { type: Type.STRING },
              menuHighlights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    course: { type: Type.STRING },
                    items: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ["course", "items"],
                },
              },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      enum: [
                        "food_produce",
                        "proteins_meat",
                        "bakery_dairy",
                        "beverages_bar",
                        "decor_theme",
                        "tableware_supplies",
                        "entertainment_favors",
                        "ice_logistics",
                      ],
                    },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    estimatedUnitPrice: { type: Type.NUMBER },
                    estimatedTotalPrice: { type: Type.NUMBER },
                    storeType: {
                      type: Type.STRING,
                      enum: [
                        "supermarket",
                        "wholesale_club",
                        "liquor_store",
                        "party_store",
                        "bakery_specialty",
                        "online_home",
                      ],
                    },
                    notes: { type: Type.STRING },
                    dietaryTags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    isEssential: { type: Type.BOOLEAN },
                    brandOrSizeRecommendation: { type: Type.STRING },
                  },
                  required: [
                    "name",
                    "category",
                    "quantity",
                    "unit",
                    "estimatedUnitPrice",
                    "estimatedTotalPrice",
                    "storeType",
                    "isEssential",
                  ],
                },
              },
              timeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeframe: { type: Type.STRING },
                    title: { type: Type.STRING },
                    tasks: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          text: { type: Type.STRING },
                          category: { type: Type.STRING },
                        },
                        required: ["text"],
                      },
                    },
                  },
                  required: ["timeframe", "title", "tasks"],
                },
              },
              expertTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["title", "theme", "items", "timeline", "menuHighlights", "expertTips"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");

      // Assemble full PartyPlan object with unique IDs
      const fullPlan = {
        id: `plan-${Date.now()}`,
        details: {
          title: parsed.title || details?.title || 'Custom Party Plan',
          theme: parsed.theme || details?.theme || 'Curated Party',
          occasion: parsed.occasion || details?.occasion || 'Celebration',
          adultCount: adults,
          kidCount: kids,
          durationHours: hours,
          budget: budget,
          venueType: venueType,
          dietaryRestrictions: details?.dietaryRestrictions || [],
          vibe: vibe,
          notes: details?.notes || parsed.summary || '',
        },
        drinksCalc,
        foodCalc,
        menuHighlights: parsed.menuHighlights || [],
        items: (parsed.items || []).map((item: any, idx: number) => ({
          ...item,
          id: `item-${Date.now()}-${idx}`,
          checked: false,
          estimatedTotalPrice: Number(item.estimatedTotalPrice) || Number(item.quantity * item.estimatedUnitPrice) || 0,
        })),
        timeline: (parsed.timeline || []).map((phase: any, pIdx: number) => ({
          id: `phase-${Date.now()}-${pIdx}`,
          timeframe: phase.timeframe,
          title: phase.title,
          tasks: (phase.tasks || []).map((t: any, tIdx: number) => ({
            id: `task-${Date.now()}-${pIdx}-${tIdx}`,
            text: t.text,
            completed: false,
            category: t.category || 'prep',
          })),
        })),
        expertTips: parsed.expertTips || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      res.json(fullPlan);
    } catch (err: any) {
      console.error("Error generating party plan:", err);
      // Fallback gracefully on any API error
      const adults = Number(req.body.details?.adultCount) || 12;
      const kids = Number(req.body.details?.kidCount) || 0;
      const hours = Number(req.body.details?.durationHours) || 3;
      const drinksCalc = calculatePartyDrinks(adults, kids, hours, req.body.details?.venueType || 'indoor_home');
      const foodCalc = calculateFoodPortions(adults, kids, hours, req.body.details?.vibe || 'festive_lively');
      res.json(createFallbackPlan(req.body.userPrompt, req.body.details, drinksCalc, foodCalc));
    }
  });

  // API Route: Multi-turn Chat Assistant & Shopping Item Suggestions
  app.post("/api/party/chat", async (req, res) => {
    try {
      const { message, planContext, conversationHistory } = req.body;
      const ai = getGenAI();

      if (!ai) {
        return res.json(createFallbackChatResponse(message, planContext));
      }

      const promptContext = `
You are CymbalMart Assistant, an intelligent, cheerful, and expert AI shopping assistant and event consultant built to interact with CymbalMart customers.
You have access to the customer's current party/event plan:
Current Event: ${planContext?.details?.title || 'Party'}
Guests: ${planContext?.details?.adultCount || 10} Adults, ${planContext?.details?.kidCount || 0} Kids
Budget: $${planContext?.details?.budget || 200}
Items in Cart: ${(planContext?.items || []).length} items (Total estimated: $${(planContext?.items || []).reduce((sum: number, i: any) => sum + (i.estimatedTotalPrice || 0), 0).toFixed(2)})
Dietary Preferences: ${(planContext?.details?.dietaryRestrictions || []).join(', ') || 'None specified'}

Customer inquiry: "${message}"

As CymbalMart Assistant:
1. Greet and assist the customer with warm, helpful, and retail-savvy expertise.
2. If the customer asks for recipes, items, dietary substitutions, store aisles, party themes, or ways to save money, provide clear answers and suggest specific items available at CymbalMart.
3. Return structured suggestedItems in the JSON response so the customer can add them directly to their CymbalMart list/cart with a single tap.
4. Offer 2-3 helpful quickActions for customer follow-up.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: promptContext,
        config: {
          systemInstruction: "You are the CymbalMart Assistant chatbot, helping customers plan their parties, organize grocery and party supplies, solve portion calculations, recommend brand items, and optimize budgets.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: { type: Type.STRING },
              suggestedItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      enum: [
                        "food_produce",
                        "proteins_meat",
                        "bakery_dairy",
                        "beverages_bar",
                        "decor_theme",
                        "tableware_supplies",
                        "entertainment_favors",
                        "ice_logistics",
                      ],
                    },
                    quantity: { type: Type.NUMBER },
                    unit: { type: Type.STRING },
                    estimatedUnitPrice: { type: Type.NUMBER },
                    estimatedTotalPrice: { type: Type.NUMBER },
                    storeType: {
                      type: Type.STRING,
                      enum: [
                        "supermarket",
                        "wholesale_club",
                        "liquor_store",
                        "party_store",
                        "bakery_specialty",
                        "online_home",
                      ],
                    },
                    notes: { type: Type.STRING },
                    dietaryTags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    isEssential: { type: Type.BOOLEAN },
                  },
                  required: ["name", "category", "quantity", "unit", "estimatedUnitPrice", "storeType"],
                },
              },
              quickActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    actionType: { type: Type.STRING },
                    payload: { type: Type.STRING },
                  },
                  required: ["label", "actionType"],
                },
              },
            },
            required: ["replyText"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({
        text: parsed.replyText || "I've reviewed your request and suggested some great ideas for your party!",
        suggestedItems: (parsed.suggestedItems || []).map((item: any, idx: number) => ({
          ...item,
          id: `suggested-${Date.now()}-${idx}`,
          checked: false,
          estimatedTotalPrice: Number(item.estimatedTotalPrice) || Number(item.quantity * item.estimatedUnitPrice) || 0,
        })),
        quickActions: parsed.quickActions || [],
      });
    } catch (err: any) {
      console.error("Error in chat agent:", err);
      res.json(createFallbackChatResponse(req.body.message, req.body.planContext));
    }
  });

  // API Route: Budget Optimization Analyzer
  app.post("/api/party/optimize-budget", async (req, res) => {
    try {
      const { plan, targetBudget } = req.body;
      const ai = getGenAI();

      const currentTotal = (plan?.items || []).reduce((acc: number, item: any) => acc + (item.estimatedTotalPrice || 0), 0);
      const target = Number(targetBudget) || Number(plan?.details?.budget) || currentTotal;

      if (!ai) {
        return res.json({
          currentTotal,
          targetBudget: target,
          savings: Math.max(0, currentTotal - target),
          recommendations: [
            {
              itemOrCategory: "Beverages & Mixers",
              strategy: "Switch premium single mixers to club store 24-packs or batch punch bowls.",
              estimatedSavings: 25.0,
            },
            {
              itemOrCategory: "Proteins & Meats",
              strategy: "Buy chicken thighs and pork shoulder in wholesale bulk family packs rather than pre-marinated cuts.",
              estimatedSavings: 18.5,
            },
            {
              itemOrCategory: "Decorations",
              strategy: "Use reusable string fairy lights, printable table signage, and fresh citrus bowl centerpieces instead of single-use plastic banners.",
              estimatedSavings: 15.0,
            },
          ],
        });
      }

      const prompt = `
Analyze this party shopping list and find intelligent budget optimization strategies to reach or stay within $${target}:
Current items: ${JSON.stringify((plan?.items || []).map((i: any) => ({ name: i.name, category: i.category, total: i.estimatedTotalPrice, store: i.storeType })))}
Current Total: $${currentTotal.toFixed(2)}
Target Budget: $${target.toFixed(2)}

Provide specific, realistic, high-impact savings recommendations (e.g. store tier switches, wholesale bulk swaps, smart batch cooking swaps, DIY decor) without degrading the guest experience.
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    itemOrCategory: { type: Type.STRING },
                    strategy: { type: Type.STRING },
                    estimatedSavings: { type: Type.NUMBER },
                  },
                  required: ["itemOrCategory", "strategy", "estimatedSavings"],
                },
              },
              summaryTip: { type: Type.STRING },
            },
            required: ["recommendations", "summaryTip"],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({
        currentTotal,
        targetBudget: target,
        savings: Math.max(0, currentTotal - target),
        recommendations: parsed.recommendations || [],
        summaryTip: parsed.summaryTip || "You can save significantly with wholesale bulk purchases and DIY batch drinks!",
      });
    } catch (err: any) {
      console.error("Error optimizing budget:", err);
      res.status(500).json({ error: "Failed to optimize budget" });
    }
  });

  // Vite Middleware integration for SPA dev & static serving in prod
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Party Planner Shopping Agent server running on http://0.0.0.0:${PORT}`);
  });
}

function createFallbackPlan(userPrompt: string, details: any, drinksCalc: any, foodCalc: any) {
  const title = details?.title || 'Celebration Party Plan';
  const theme = details?.theme || 'Classic Social Gathering';
  const adults = Number(details?.adultCount) || 12;
  const budget = Number(details?.budget) || 250;

  return {
    id: `plan-${Date.now()}`,
    details: {
      title,
      theme,
      occasion: details?.occasion || 'Party',
      adultCount: adults,
      kidCount: Number(details?.kidCount) || 0,
      durationHours: Number(details?.durationHours) || 3,
      budget,
      venueType: details?.venueType || 'indoor_home',
      dietaryRestrictions: details?.dietaryRestrictions || [],
      vibe: details?.vibe || 'festive_lively',
      notes: details?.notes || userPrompt || 'Custom party shopping plan',
    },
    drinksCalc,
    foodCalc,
    menuHighlights: [
      { course: 'Welcome Bites', items: ['Gourmet Crostini with Goat Cheese & Honey', 'Fresh Herb Dip with Crudités'] },
      { course: 'Main Spread', items: ['Artisan Flatbreads & Roasted Skewers', 'Crisp Seasonal Green Salad with Dijon Vinaigrette'] },
      { course: 'Bar & Drinks', items: ['Craft Beer Selection & Crisp White Wine', 'Sparkling Citrus Berry Spritz (Mocktail)'] },
      { course: 'Dessert', items: ['Mini Dark Chocolate Tartlets', 'Fresh Berry Medley'] },
    ],
    items: [
      {
        id: `item-fb-1`,
        name: 'Assorted Gourmet Cheeses & Charcuterie',
        category: 'bakery_dairy',
        quantity: 2,
        unit: 'lbs',
        estimatedUnitPrice: 14.00,
        estimatedTotalPrice: 28.00,
        storeType: 'supermarket',
        notes: 'Brie, sharp cheddar, prosciutto',
        dietaryTags: ['High-Protein'],
        checked: false,
        isEssential: true,
      },
      {
        id: `item-fb-2`,
        name: 'Fresh Lemons, Limes, Berries & Herb Garnish',
        category: 'food_produce',
        quantity: 1,
        unit: 'basket set',
        estimatedUnitPrice: 12.50,
        estimatedTotalPrice: 12.50,
        storeType: 'supermarket',
        notes: 'For cocktails, water dispensers, and plating',
        dietaryTags: ['Vegan', 'Gluten-Free'],
        checked: false,
        isEssential: true,
      },
      {
        id: `item-fb-3`,
        name: 'Chilled Craft Beer & Hard Seltzers (12-pack)',
        category: 'beverages_bar',
        quantity: 2,
        unit: '12-packs',
        estimatedUnitPrice: 18.99,
        estimatedTotalPrice: 37.98,
        storeType: 'supermarket',
        notes: 'Variety selection to suit all guest tastes',
        dietaryTags: ['Alcoholic'],
        checked: false,
        isEssential: true,
      },
      {
        id: `item-fb-4`,
        name: 'Sparkling Mineral Waters & Craft Sodas',
        category: 'beverages_bar',
        quantity: 3,
        unit: '8-packs',
        estimatedUnitPrice: 5.49,
        estimatedTotalPrice: 16.47,
        storeType: 'supermarket',
        notes: 'Refreshing non-alcoholic hydration',
        dietaryTags: ['Non-Alcoholic'],
        checked: false,
        isEssential: true,
      },
      {
        id: `item-fb-5`,
        name: 'Sturdy Compostable Dinner Plates & Napkins',
        category: 'tableware_supplies',
        quantity: 1,
        unit: '50-ct pack',
        estimatedUnitPrice: 13.99,
        estimatedTotalPrice: 13.99,
        storeType: 'party_store',
        notes: 'Eco-friendly sugarcane or palm leaf',
        checked: false,
        isEssential: true,
      },
      {
        id: `item-fb-6`,
        name: 'Filtered Beverage Ice',
        category: 'ice_logistics',
        quantity: 3,
        unit: '10-lb bags',
        estimatedUnitPrice: 3.50,
        estimatedTotalPrice: 10.50,
        storeType: 'supermarket',
        notes: '1 bag for cocktail shaker, 2 bags for cooler bucket',
        checked: false,
        isEssential: true,
      },
    ],
    timeline: [
      {
        id: 'phase-fb-1',
        timeframe: '2 Days Before',
        title: 'Shopping Run & Music Playlist',
        tasks: [
          { id: 'tf-1', text: 'Buy dry goods, tableware, and non-perishable beverages', completed: false, category: 'shopping' },
          { id: 'tf-2', text: 'Queue up the party soundtrack', completed: false, category: 'host' },
        ],
      },
      {
        id: 'phase-fb-2',
        timeframe: 'Party Day: 2 Hours Prior',
        title: 'Station Setup & Ice Bucket Fill',
        tasks: [
          { id: 'tf-3', text: 'Chill drinks on ice and arrange self-serve drink station', completed: false, category: 'prep' },
          { id: 'tf-4', text: 'Platter cheeses and room-temperature finger foods', completed: false, category: 'cooking' },
        ],
      },
    ],
    expertTips: [
      'Set up the drink station away from the kitchen to prevent kitchen crowding.',
      'Pre-slice all garnishes (lemons, limes, herbs) and store in a sealed damp paper towel for instant freshness.',
      'Light candles or set lamps 30 minutes before arrival to set a warm, welcoming ambience.',
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function createFallbackChatResponse(message: string, planContext: any) {
  const lower = (message || '').toLowerCase();

  if (lower.includes('cocktail') || lower.includes('drink') || lower.includes('bar')) {
    return {
      text: "Hello! CymbalMart Assistant here. For a standout beverage station, I recommend preparing a signature batch punch (like a Sparkling Rosemary Citrus Spritz or Apple Cider Sangria) and setting up a self-serve garnish bar with citrus wheels, fresh mint, and craft ice from CymbalMart.",
      suggestedItems: [
        {
          id: `sug-${Date.now()}-1`,
          name: "Fresh Mint & Rosemary Herb Packs",
          category: "food_produce",
          quantity: 2,
          unit: "packs",
          estimatedUnitPrice: 2.99,
          estimatedTotalPrice: 5.98,
          storeType: "supermarket",
          notes: "Aromatic cocktail and mocktail garnishes (Produce Aisle)",
          dietaryTags: ["Vegan"],
          checked: false,
          isEssential: false,
        },
        {
          id: `sug-${Date.now()}-2`,
          name: "CymbalMart Sparkling Organic Lemonade & Berry Spritz",
          category: "beverages_bar",
          quantity: 3,
          unit: "bottles",
          estimatedUnitPrice: 3.49,
          estimatedTotalPrice: 10.47,
          storeType: "supermarket",
          notes: "Non-alcoholic bubbly mixer (Aisle 5 - Beverages)",
          dietaryTags: ["Non-Alcoholic"],
          checked: false,
          isEssential: false,
        },
      ],
      quickActions: [
        { label: "Calculate exact ice needed", actionType: "ask_question" },
        { label: "Add batch mocktail recipe", actionType: "ask_question" },
      ],
    };
  }

  if (lower.includes('budget') || lower.includes('cheap') || lower.includes('save') || lower.includes('cost')) {
    return {
      text: "CymbalMart Assistant at your service! Here are 3 quick ways to save on your party cart: 1) Switch to CymbalMart Host Club bulk packs for cheeses and chips, 2) Choose heavy finger appetizers over multiple sit-down main dishes, and 3) Make a single crowd-pleaser batch cocktail rather than stocking individual bottles.",
      suggestedItems: [],
      quickActions: [
        { label: "Show store breakdown", actionType: "ask_question" },
        { label: "Optimize current shopping list", actionType: "adjust_budget" },
      ],
    };
  }

  return {
    text: `Hello! I'm your CymbalMart Assistant. I've analyzed your event setup for ${planContext?.details?.adultCount || 12} guests with a budget of $${planContext?.details?.budget || 200}. I can help you find products, calculate portions, adjust dietary choices, or locate items in store aisles. What would you like to explore?`,
    suggestedItems: [
      {
        id: `sug-${Date.now()}-3`,
        name: "Eco-Friendly Bamboo Cocktail Picks & Tongs",
        category: "tableware_supplies",
        quantity: 1,
        unit: "100-pack",
        estimatedUnitPrice: 6.99,
        estimatedTotalPrice: 6.99,
        storeType: "party_store",
        notes: "Hygienic and stylish for finger food & charcuterie (Aisle 12 - Party)",
        checked: false,
        isEssential: true,
      },
    ],
    quickActions: [
      { label: "Review drink calculations", actionType: "ask_question" },
      { label: "Add dietary substitutes", actionType: "ask_question" },
      { label: "Suggest signature cocktail", actionType: "ask_question" },
    ],
  };
}

startServer();
