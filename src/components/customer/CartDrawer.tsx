import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useSystem } from '../../context/SystemContext';
import { X, Trash2, Plus, Minus, Zap, ArrowRight, ShoppingBag, Tag, Check, Sparkles } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { 
    items, 
    restaurant, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeItem, 
    clearCart,
    appliedPromo,
    discountAmount,
    applyPromoCode,
    removePromoCode,
    subtotal, 
    surgeMultiplier, 
    surgeFee, 
    deliveryFee, 
    tax, 
    total,
    setIsCheckoutOpen
  } = useCart();
  const { surgeActive: systemSurge } = useSystem();

  const [promoInput, setPromoInput] = useState<string>('');

  if (!isCartOpen) return null;

  const handleApplyPromo = (code: string) => {
    applyPromoCode(code);
    setPromoInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={() => setIsCartOpen(false)}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
          
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-orange-100 rounded-xl text-orange-600">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Basket</h2>
                {restaurant && (
                  <p className="text-xs text-slate-500 font-medium truncate max-w-[220px]">
                    Ordering from {restaurant.name}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">Your cart is empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Browse localized restaurant menus and add your favorite dishes to get started.
                </p>
              </div>
            ) : (
              <>
                {/* Clear cart row */}
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {items.length} {items.length === 1 ? 'Dish' : 'Dishes'} Selected
                  </span>
                  <button
                    onClick={clearCart}
                    className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear All
                  </button>
                </div>

                {/* Items List */}
                <div className="space-y-3">
                  {items.map(line => (
                    <div
                      key={line.cartItemId}
                      className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0 pr-3">
                          <div className="text-xs font-bold text-slate-900 line-clamp-1">
                            {line.item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 font-mono">
                            ${line.unitPrice.toFixed(2)} each
                          </div>
                        </div>

                        {/* Quantity Selector */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center bg-white border border-slate-200 rounded-lg shadow-xs">
                            <button
                              onClick={() => updateQuantity(line.cartItemId, -1)}
                              className="p-1 hover:bg-slate-100 text-slate-600 transition rounded-l-lg"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-slate-800">
                              {line.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(line.cartItemId, 1)}
                              className="p-1 hover:bg-slate-100 text-slate-600 transition rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-xs font-bold text-slate-900 w-12 text-right">
                            ${(line.unitPrice * line.quantity).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Customization Details Badges */}
                      {(line.portionSize || line.spiceLevel || (line.customizations && line.customizations.length > 0) || line.instructions) && (
                        <div className="pt-1 border-t border-slate-100/80 flex flex-wrap gap-1 items-center">
                          {line.portionSize && line.portionSize !== 'Regular' && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">
                              {line.portionSize}
                            </span>
                          )}
                          {line.spiceLevel && (
                            <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">
                              {line.spiceLevel}
                            </span>
                          )}
                          {line.customizations?.map((c, cIdx) => (
                            <span key={cIdx} className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">
                              +{c.optionName}
                            </span>
                          ))}
                          {line.instructions && (
                            <span className="text-[10px] text-amber-700 italic block w-full mt-0.5">
                              Note: {line.instructions}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Promo Code Entry Box */}
                <div className="pt-2">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5 text-orange-500" /> Promo Code & Discounts
                      </span>
                      {appliedPromo && (
                        <button
                          onClick={removePromoCode}
                          className="text-[11px] text-rose-600 hover:text-rose-700 font-medium"
                        >
                          Remove
                        </button>
                      )}
                    </div>

                    {appliedPromo ? (
                      <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800">
                        <div className="flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <div>
                            <span className="font-bold">{appliedPromo.code}</span>
                            <p className="text-[10px] text-emerald-600">{appliedPromo.description}</p>
                          </div>
                        </div>
                        <span className="font-bold text-emerald-700">
                          {appliedPromo.discountType === 'FREE_DELIVERY' ? 'FREE DELIV' : appliedPromo.discountType === 'NO_SURGE' ? 'SURGE WAIVED' : `-$${discountAmount.toFixed(2)}`}
                        </span>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. QUICK50"
                          value={promoInput}
                          onChange={e => setPromoInput(e.target.value.toUpperCase())}
                          className="flex-1 text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg uppercase tracking-wider focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleApplyPromo(promoInput)}
                          disabled={!promoInput.trim()}
                          className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition"
                        >
                          Apply
                        </button>
                      </div>
                    )}

                    {/* Quick promo suggestion pills */}
                    {!appliedPromo && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['QUICK50', 'FREEDELIVERY', 'NOSURGE', 'TASTY10'].map(code => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => handleApplyPromo(code)}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-600 border border-slate-200 transition font-mono"
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Surge Alert inside cart if active */}
                {systemSurge && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                    <Zap className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Peak Dining Surge Active</span>
                      <p className="text-[11px] text-amber-800 mt-0.5">
                        {appliedPromo?.discountType === 'NO_SURGE' 
                          ? 'Promo NOSURGE applied: Surge surcharge waived!' 
                          : 'High order density during rush hours. Additional fee prioritizes rapid courier allocation.'}
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer with Calculations */}
          {items.length > 0 && (
            <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-slate-800">${subtotal.toFixed(2)}</span>
                </div>

                {appliedPromo && discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Promo Discount ({appliedPromo.code})
                    </span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                {systemSurge && (
                  <div className="flex justify-between text-amber-700 font-medium">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3 h-3 fill-amber-500 text-amber-500" /> Peak Surge Fee
                    </span>
                    <span>{appliedPromo?.discountType === 'NO_SURGE' ? <span className="line-through text-slate-400">$0.00</span> : `+$${surgeFee.toFixed(2)}`}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-medium text-slate-800">
                    {appliedPromo?.discountType === 'FREE_DELIVERY' ? <span className="text-emerald-600 font-bold">FREE</span> : `$${deliveryFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Tax (8%)</span>
                  <span className="font-medium text-slate-800">${tax.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Order Total</span>
                  <span className="text-orange-600">${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition active:scale-[0.99]"
              >
                <span>Proceed to Payment (${total.toFixed(2)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

