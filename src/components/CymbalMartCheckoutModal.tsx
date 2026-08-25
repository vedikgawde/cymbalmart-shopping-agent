import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ShoppingBag,
  X,
  CheckCircle2,
  Truck,
  MapPin,
  Clock,
  Tag,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Printer,
  Copy,
  Check,
  Store,
  ChevronRight,
  AlertCircle,
  QrCode,
  CreditCard,
  Percent,
} from 'lucide-react';
import { PartyPlan, ShoppingItem } from '../types';
import { formatCurrency, STORE_LABELS } from '../utils/calculator';

interface CymbalMartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: PartyPlan;
  onUpdatePlanItem?: (itemId: string, updates: Partial<ShoppingItem>) => void;
}

export const CymbalMartCheckoutModal: React.FC<CymbalMartCheckoutModalProps> = ({
  isOpen,
  onClose,
  plan,
  onUpdatePlanItem,
}) => {
  const [fulfillmentType, setFulfillmentType] = useState<'curbside' | 'delivery'>('curbside');
  const [selectedSlot, setSelectedSlot] = useState<string>('Today: 2:00 PM - 3:00 PM (Curbside Bay 4)');
  const [substitutionRule, setSubstitutionRule] = useState<'smart_swap' | 'exact_only' | 'organic_prefer'>('smart_swap');
  const [appliedPromo, setAppliedPromo] = useState<boolean>(true);
  const [isCheckingOut, setIsCheckingOut] = useState<boolean>(false);
  const [orderConfirmed, setOrderConfirmed] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  if (!isOpen) return null;

  const rawSubtotal = plan.items.reduce((s, i) => s + (i.estimatedTotalPrice || 0), 0);
  const promoDiscount = appliedPromo ? Math.min(25, rawSubtotal * 0.1) : 0;
  const estimatedTax = (rawSubtotal - promoDiscount) * 0.065;
  const fulfillmentFee = fulfillmentType === 'delivery' ? 4.99 : 0.0;
  const finalTotal = Math.max(0, rawSubtotal - promoDiscount + estimatedTax + fulfillmentFee);

  const handlePlaceOrder = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setOrderConfirmed(true);
      setOrderId(`CM-HOST-${Math.floor(100000 + Math.random() * 900000)}`);
      try {
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#6366f1', '#f59e0b', '#f43f5e'],
        });
      } catch (e) {
        // ignore
      }
    }, 1200);
  };

  const handleCopyOrderSummary = () => {
    const summary = `🎉 CymbalMart Party Order: ${plan.details.title}\nOrder #: ${orderId}\nFulfillment: ${fulfillmentType === 'curbside' ? 'Curbside Pickup' : 'Express Delivery'} (${selectedSlot})\nTotal Items: ${plan.items.length} items (${formatCurrency(finalTotal)})\nPickup Location: CymbalMart Supercenter #104 (Store Aisle Map Attached)`;
    navigator.clipboard.writeText(summary);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Modal Header with CUJ Step 3 Indicator */}
        <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-indigo-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">CymbalMart 1-Click Checkout</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                  CUJ Task 3: Refine & Checkout
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Finalize constraints, apply host club savings, and route items to your local CymbalMart
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CUJ Progression Banner */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-0.5">
            <div className="flex items-center gap-1.5 text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="font-medium">1. Defined: {plan.details.adultCount + plan.details.kidCount} Guests</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <div className="flex items-center gap-1.5 text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="font-medium">2. Reviewed: {plan.items.length} Items</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <div className="flex items-center gap-1.5 font-bold text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>3. Refine & Checkout</span>
            </div>
          </div>
        </div>

        {!orderConfirmed ? (
          <div className="p-6 max-h-[72vh] overflow-y-auto space-y-6">
            {/* Fulfillment Options */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Select Fulfillment Method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentType('curbside');
                    setSelectedSlot('Today: 2:00 PM - 3:00 PM (Curbside Bay 4)');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    fulfillmentType === 'curbside'
                      ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Store className="w-4 h-4 text-emerald-600" />
                      <span>Free Curbside Pickup</span>
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      FREE
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Ready in 2 hours at CymbalMart Supercenter #104. Staff loads your trunk.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentType('delivery');
                    setSelectedSlot('Today: 4:00 PM - 5:30 PM (Doorstep Delivery)');
                  }}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    fulfillmentType === 'delivery'
                      ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-indigo-600" />
                      <span>Express Doorstep Delivery</span>
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                      $4.99
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Insulated chilled delivery right to your kitchen or party venue.
                  </p>
                </button>
              </div>
            </div>

            {/* Time Slot & Substitution Policy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Pickup / Delivery Window</span>
                </label>
                <select
                  value={selectedSlot}
                  onChange={(e) => setSelectedSlot(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="Today: 2:00 PM - 3:00 PM (Curbside Bay 4)">Today: 2:00 PM - 3:00 PM (Ready for Party)</option>
                  <option value="Today: 4:00 PM - 5:30 PM (Doorstep Delivery)">Today: 4:00 PM - 5:30 PM (Doorstep Delivery)</option>
                  <option value="Tomorrow Morning: 8:00 AM - 9:30 AM (Fresh Morning Run)">Tomorrow Morning: 8:00 AM - 9:30 AM</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Out-of-Stock Substitution Preference</span>
                </label>
                <select
                  value={substitutionRule}
                  onChange={(e) => setSubstitutionRule(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="smart_swap">Auto Smart Swap (Equal or Better Quality)</option>
                  <option value="organic_prefer">Prefer Organic / Local Alternative</option>
                  <option value="exact_only">Exact Brand Only (Do Not Substitute)</option>
                </select>
              </div>
            </div>

            {/* Loyalty Club & Promo Savings */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                  %
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <span>CymbalMart Host Club Reward Applied</span>
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 px-1.5 py-0.2 rounded font-semibold">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-700">
                    Saves 10% on bulk party appetizers, fresh produce, and disposable tableware.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-emerald-700">-{formatCurrency(promoDiscount)}</span>
              </div>
            </div>

            {/* Quick Item Preview with Aisle Routing */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Cart Items ({plan.items.length}) & In-Store Aisle Routing
                </label>
                <span className="text-[11px] text-slate-500">
                  {plan.items.filter((i) => i.isEssential).length} Essential Staples
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-48 overflow-y-auto text-xs">
                {plan.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {item.quantity} {item.unit} • Aisle {idx % 8 + 1} ({STORE_LABELS[item.storeType]?.label || item.storeType})
                        </div>
                      </div>
                    </div>
                    <div className="font-bold text-slate-800">
                      {formatCurrency(item.estimatedTotalPrice)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal ({plan.items.length} items):</span>
                <span className="font-semibold">{formatCurrency(rawSubtotal)}</span>
              </div>
              {appliedPromo && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>CymbalMart Host Rewards:</span>
                  <span>-{formatCurrency(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Fulfillment Fee ({fulfillmentType === 'curbside' ? 'Curbside Pickup' : 'Express Delivery'}):</span>
                <span>{fulfillmentFee === 0 ? 'FREE' : formatCurrency(fulfillmentFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Local Sales Tax (6.5%):</span>
                <span>{formatCurrency(estimatedTax)}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-bold text-slate-900">
                <span>Final Order Total:</span>
                <span className="text-base text-emerald-700">{formatCurrency(finalTotal)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Back to Planning
              </button>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isCheckingOut}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {isCheckingOut ? (
                  <span>Dispatching to CymbalMart...</span>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Confirm & Send to CymbalMart ({formatCurrency(finalTotal)})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Confirmation Screen */
          <div className="p-8 text-center space-y-5 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-900">Order Confirmed with CymbalMart!</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Your party items are scheduled for <strong>{fulfillmentType === 'curbside' ? 'Curbside Pickup' : 'Delivery'}</strong> at <strong>{selectedSlot}</strong>.
              </p>
            </div>

            {/* Digital Pickup Pass / Barcode Card */}
            <div className="max-w-sm mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left space-y-3 shadow-xs">
              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <div>
                  <div className="text-[10px] uppercase font-bold text-slate-400">Order Reference</div>
                  <div className="text-sm font-black text-slate-900 font-mono">{orderId}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Status</div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Queued in Aisle
                  </span>
                </div>
              </div>

              <div className="text-xs space-y-1 text-slate-600">
                <div><strong>Event:</strong> {plan.details.title}</div>
                <div><strong>Guest Count:</strong> {plan.details.adultCount + plan.details.kidCount} Guests</div>
                <div><strong>Items:</strong> {plan.items.length} Curated Items</div>
                <div><strong>Total Charged:</strong> {formatCurrency(finalTotal)}</div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-center gap-2 text-[11px] text-slate-500">
                <QrCode className="w-4 h-4 text-slate-700" />
                <span>Show this pass or QR at Curbside Bay 4</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyOrderSummary}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied Details!' : 'Share Pass with Co-Hosts'}</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Aisle Checklist</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <span>Return to Party Dashboard</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
