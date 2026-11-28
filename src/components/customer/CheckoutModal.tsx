import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useOrder } from '../../context/OrderContext';
import { PaymentMethod } from '../../types';
import { 
  X, 
  CreditCard, 
  Smartphone, 
  Wallet, 
  MapPin, 
  ShieldCheck, 
  Loader2, 
  Building2, 
  Coins, 
  CalendarClock,
  Sparkles,
  Lock
} from 'lucide-react';

export const CheckoutModal: React.FC = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    items, 
    restaurant, 
    subtotal, 
    surgeMultiplier, 
    surgeFee, 
    deliveryFee, 
    tax, 
    total, 
    appliedPromo,
    discountAmount,
    clearCart 
  } = useCart();
  
  const { placeOrder, isProcessing } = useOrder();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CREDIT_CARD');
  const [address, setAddress] = useState('42 Pine Crest Avenue, Apt 4B, Metro City');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');
  const [upiId, setUpiId] = useState('alex.johnson@okaxis');
  const [selectedBank, setSelectedBank] = useState('Chase Manhattan Bank');
  const [cryptoNetwork, setCryptoNetwork] = useState('Polygon (USDC)');
  const [processingStep, setProcessingStep] = useState<string>('');

  if (!isCheckoutOpen || !restaurant || items.length === 0) return null;

  const handlePayAndOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate multi-step SOA pipeline UI feedback
    setProcessingStep('API Gateway (:8080): Validating JWT Bearer & Request Route...');
    await new Promise(r => setTimeout(r, 350));
    
    setProcessingStep('Order Service (:8083): Initializing Order State Machine...');
    await new Promise(r => setTimeout(r, 350));

    setProcessingStep(`Inter-Service Feign: Order Service ➔ Payment Service (:8084) via ${paymentMethod}...`);
    await new Promise(r => setTimeout(r, 300));
    
    try {
      await placeOrder({
        deliveryAddress: address,
        paymentMethod,
        subtotal,
        surgeMultiplier,
        surgeFee,
        deliveryFee,
        tax,
        promoCode: appliedPromo?.code,
        discountAmount: discountAmount > 0 ? discountAmount : undefined,
        totalAmount: total,
        restaurantId: restaurant.restaurant_id,
        restaurantName: restaurant.name,
        items: items.map(line => ({
          cart_item_id: line.cartItemId,
          item_id: line.item.item_id,
          name: line.item.name,
          price: line.unitPrice,
          quantity: line.quantity,
          instructions: line.instructions,
          customizations: line.customizations,
          portionSize: line.portionSize,
          spiceLevel: line.spiceLevel,
        })),
      });

      clearCart();
      setIsCheckoutOpen(false);
    } catch (err) {
      console.error('Checkout failed:', err);
    } finally {
      setProcessingStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-orange-600/90 rounded-xl shadow-md shadow-orange-600/30">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold">Multi-Rail Digital Payment Gateway</h3>
                <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-bold">
                  256-bit SSL
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                QuickBite Microservice Payment Orchestration with Eureka Idempotency
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            disabled={isProcessing}
            className="text-white/70 hover:text-white p-1 rounded-lg transition disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handlePayAndOrder} className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          
          {/* Delivery Address */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-orange-600" />
              Delivery Destination
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={e => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none bg-slate-50/50"
            />
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Select Payment Method</span>
              <span className="text-[10px] text-slate-500 lowercase font-normal">
                Supported via OpenFeign inter-service calls
              </span>
            </label>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'CREDIT_CARD', label: 'Credit/Debit', icon: CreditCard, badge: 'Visa/MC' },
                { id: 'UPI', label: 'Instant UPI', icon: Smartphone, badge: 'Zero Fee' },
                { id: 'APPLE_GOOGLE_PAY', label: 'Apple/GPay', icon: Sparkles, badge: '1-Click' },
                { id: 'QUICK_WALLET', label: 'Cash Wallet', icon: Wallet, badge: '$250 Bal' },
                { id: 'NET_BANKING', label: 'Net Banking', icon: Building2, badge: 'Direct Wire' },
                { id: 'BNPL_POSTPAID', label: 'Pay Later', icon: CalendarClock, badge: '0% / 30d' },
                { id: 'CRYPTO_PAY', label: 'Crypto (USDC)', icon: Coins, badge: 'Instant' },
              ].map(opt => {
                const Icon = opt.icon;
                const isSelected = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id as PaymentMethod)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-center transition relative ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/80 text-orange-900 ring-2 ring-orange-500/20 font-bold shadow-xs'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-orange-600' : 'text-slate-500'}`} />
                    <span className="text-[11px] font-bold">{opt.label}</span>
                    <span className="text-[9px] text-slate-400 font-mono">{opt.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method Details */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            {paymentMethod === 'CREDIT_CARD' && (
              <div className="space-y-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={e => setCardNumber(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Expires</label>
                    <input
                      type="text"
                      defaultValue="08/29"
                      className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      defaultValue="891"
                      className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'UPI' && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Virtual Payment Address (VPA)</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="username@bank"
                  className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded-lg bg-white"
                />
                <p className="text-[10px] text-slate-500 mt-1">Instant NPCI switch gateway routing via microservices</p>
              </div>
            )}

            {paymentMethod === 'APPLE_GOOGLE_PAY' && (
              <div className="flex items-center justify-between text-xs text-slate-700 py-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black">
                    
                  </div>
                  <div>
                    <div className="font-bold">Apple Pay / Google Wallet Express</div>
                    <div className="text-[10px] text-slate-500">Biometric TouchID / FaceID Token Generated</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-slate-900 text-white px-2.5 py-1 rounded-lg">
                  1-Click Ready
                </span>
              </div>
            )}

            {paymentMethod === 'QUICK_WALLET' && (
              <div className="flex items-center justify-between text-xs text-slate-700">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    $
                  </div>
                  <div>
                    <div className="font-bold">QuickBite Cash Balance</div>
                    <div className="text-[11px] text-slate-500">Available: $250.00 • Zero Processing Fee</div>
                  </div>
                </div>
                <span className="text-[11px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  Instant Auto-Debit
                </span>
              </div>
            )}

            {paymentMethod === 'NET_BANKING' && (
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-600">Select Bank Entity</label>
                <select
                  value={selectedBank}
                  onChange={e => setSelectedBank(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-medium"
                >
                  <option value="Chase Manhattan Bank">Chase Bank USA</option>
                  <option value="Bank of America">Bank of America</option>
                  <option value="Wells Fargo">Wells Fargo</option>
                  <option value="Citibank">Citibank Global</option>
                  <option value="HDFC Bank">HDFC Direct Banking</option>
                  <option value="ICICI Bank">ICICI Corporate NetBanking</option>
                </select>
                <p className="text-[10px] text-slate-500">Redirects to secure banking gateway token bridge</p>
              </div>
            )}

            {paymentMethod === 'BNPL_POSTPAID' && (
              <div className="flex items-center justify-between text-xs text-slate-700 py-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-black">
                    Kl.
                  </div>
                  <div>
                    <div className="font-bold">Klarna / Postpaid 30-Day Pay</div>
                    <div className="text-[10px] text-slate-500">Pay $0.00 today • Due in 30 days at 0% APR</div>
                  </div>
                </div>
                <span className="text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-200 px-2 py-0.5 rounded-full">
                  Pre-Approved
                </span>
              </div>
            )}

            {paymentMethod === 'CRYPTO_PAY' && (
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-600">Blockchain Network</label>
                <select
                  value={cryptoNetwork}
                  onChange={e => setCryptoNetwork(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-mono"
                >
                  <option value="Polygon (USDC)">Polygon Proof-of-Stake (USDC)</option>
                  <option value="Arbitrum One (USDC)">Arbitrum One L2 (USDC)</option>
                  <option value="Solana (USDC)">Solana SPL (USDC)</option>
                </select>
                <div className="text-[10px] text-slate-500 font-mono">
                  Smart contract escrow verified: 0x4f82...88a2
                </div>
              </div>
            )}

            {/* SOA Telemetry Badge in payment form */}
            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="flex items-center gap-1 text-emerald-700">
                <Lock className="w-3 h-3" /> Fraud Risk Score: 0.02 (Low)
              </span>
              <span>Idempotency: ENFORCED</span>
            </div>
          </div>

          {/* Amount Breakdown Summary */}
          <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Items ({items.length})</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {surgeFee > 0 && (
              <div className="flex justify-between text-amber-700 font-semibold">
                <span>Peak Surge Fee</span>
                <span>+{appliedPromo?.discountType === 'NO_SURGE' ? '$0.00 (Waived)' : `$${surgeFee.toFixed(2)}`}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>{appliedPromo?.discountType === 'FREE_DELIVERY' ? <span className="text-emerald-600 font-bold">FREE</span> : `$${deliveryFee.toFixed(2)}`}</span>
            </div>
            {appliedPromo && discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Promo Discount ({appliedPromo.code})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Taxes</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1.5 border-t border-slate-200">
              <span>Total Payable</span>
              <span className="text-orange-600 text-base">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Microservice Processing Step Indicator */}
          {processingStep && (
            <div className="p-3 bg-slate-900 text-slate-200 rounded-xl text-xs space-y-1 animate-pulse">
              <div className="flex items-center gap-2 text-orange-400 font-semibold">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Microservices Orchestration in Progress:</span>
              </div>
              <div className="text-[11px] font-mono text-slate-300 pl-5">
                {processingStep}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition active:scale-[0.99]"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing Transaction...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Authorize & Pay ${total.toFixed(2)}</span>
              </>
            )}
          </button>

          <p className="text-[10px] text-center text-slate-400">
            Encrypted with 256-bit SSL • Microservice Idempotency Token Enforced
          </p>
        </form>

      </div>
    </div>
  );
};
