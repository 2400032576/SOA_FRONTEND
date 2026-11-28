import React, { useState } from 'react';
import { useOrder } from '../../context/OrderContext';
import { OrderStatus } from '../../types';
import { 
  X, 
  CheckCircle2, 
  Clock, 
  ChefHat, 
  Bike, 
  Home, 
  XCircle, 
  Receipt, 
  MapPin, 
  FastForward,
  Phone,
  Star,
  Printer,
  QrCode,
  Navigation,
  MessageSquare,
  Send,
  Radio,
  Gauge,
  Compass,
  BatteryCharging,
  Tag
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'courier';
  text: string;
  time: string;
}

export const OrderTrackingModal: React.FC = () => {
  const { activeTrackingOrder, setActiveTrackingOrder, updateStatus, isProcessing } = useOrder();
  const [showInvoice, setShowInvoice] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'courier',
      text: 'Hi! I have your order and am en route. Will be there shortly!',
      time: 'Just now'
    }
  ]);

  if (!activeTrackingOrder) return null;

  const steps: { status: OrderStatus; label: string; icon: any }[] = [
    { status: 'PLACED', label: 'Order Placed', icon: Clock },
    { status: 'ACCEPTED', label: 'Accepted', icon: CheckCircle2 },
    { status: 'PREPARING', label: 'In Kitchen', icon: ChefHat },
    { status: 'READY_FOR_PICKUP', label: 'Courier Ready', icon: Bike },
    { status: 'OUT_FOR_DELIVERY', label: 'On The Way', icon: Navigation },
    { status: 'DELIVERED', label: 'Delivered', icon: Home },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === activeTrackingOrder.status);
  const isRejected = activeTrackingOrder.status === 'REJECTED';

  // Fast forward simulation helper
  const handleFastForward = () => {
    if (isRejected) return;
    const nextStatuses: OrderStatus[] = [
      'PLACED',
      'ACCEPTED',
      'PREPARING',
      'READY_FOR_PICKUP',
      'OUT_FOR_DELIVERY',
      'DELIVERED'
    ];
    const currentIndex = nextStatuses.indexOf(activeTrackingOrder.status);
    if (currentIndex < nextStatuses.length - 1) {
      updateStatus(activeTrackingOrder.order_id, nextStatuses[currentIndex + 1]);
    }
  };

  // Courier coordinates progress
  const courierProgressMap: Record<OrderStatus, number> = {
    PLACED: 5,
    ACCEPTED: 20,
    PREPARING: 40,
    READY_FOR_PICKUP: 60,
    OUT_FOR_DELIVERY: 85,
    DELIVERED: 100,
    REJECTED: 0
  };
  const courierProgress = courierProgressMap[activeTrackingOrder.status] || 25;

  const courier = activeTrackingOrder.courier || {
    name: 'Carlos Mendez',
    phone: '+1 (555) 392-8119',
    vehicle: 'Electric Vespa (Scooter #41)',
    rating: 4.92,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
    license_plate: 'QB-VES-41'
  };

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(courier.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput('');

    // Simulate smart driver response after 1 second
    setTimeout(() => {
      const replies = [
        `Understood! Delivering to your door now.`,
        `Got it! I will ring the bell as requested.`,
        `Thanks for letting me know! ETA is around 4-6 minutes.`,
        `Leaving at door right now. Enjoy your meal!`
      ];
      const reply = replies[Math.floor(Math.random() * replies.length)];
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'courier',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 text-white p-5 sm:p-6 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono bg-orange-600 px-2 py-0.5 rounded text-white font-bold">
                {activeTrackingOrder.order_id}
              </span>
              <span className="text-xs text-slate-400">
                Placed {new Date(activeTrackingOrder.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <h3 className="text-lg font-bold mt-1">Live Order State & GPS Telemetry</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowInvoice(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition"
              title="View & Print Itemized Thermal Receipt"
            >
              <Printer className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">Receipt</span>
            </button>
            <button
              onClick={() => setActiveTrackingOrder(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
          
          {/* Status Tracker */}
          {isRejected ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3 text-rose-900">
              <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold">Order Rejected by Restaurant Partner</h4>
                <p className="text-xs text-rose-700 mt-1">
                  Reason: {activeTrackingOrder.rejection_reason || 'Kitchen capacity reached during peak dining surge.'}
                </p>
                <div className="mt-2 text-xs font-medium text-rose-800 bg-rose-100/70 px-2.5 py-1 rounded-lg inline-block">
                  Automatic Refund Processed by Payment Service (Refund Ref: {activeTrackingOrder.payment_id})
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="relative">
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded-full bg-slate-100">
                  <div
                    style={{ width: `${Math.max(10, ((currentStepIndex + 1) / steps.length) * 100)}%` }}
                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-500"
                  />
                </div>

                <div className="grid grid-cols-6 text-center">
                  {steps.map((step, idx) => {
                    const isPassed = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const Icon = step.icon;

                    return (
                      <div key={step.status} className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                            isCurrent
                              ? 'bg-orange-600 text-white ring-4 ring-orange-100 scale-110'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-400'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span
                          className={`text-[9px] mt-1 font-semibold leading-tight line-clamp-1 ${
                            isCurrent
                              ? 'text-orange-600 font-bold'
                              : isPassed
                              ? 'text-slate-800'
                              : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Banner */}
              <div className="p-3.5 bg-orange-50/70 border border-orange-200/70 rounded-xl flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Status: <span className="text-orange-600 font-extrabold">{activeTrackingOrder.status.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Estimated Delivery: {activeTrackingOrder.estimated_delivery_time}
                  </div>
                </div>

                {/* Simulation Control for testing the lifecycle */}
                {activeTrackingOrder.status !== 'DELIVERED' && (
                  <button
                    onClick={handleFastForward}
                    disabled={isProcessing}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-orange-300 text-orange-700 hover:bg-orange-50 rounded-lg text-xs font-semibold shadow-xs transition"
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    <span>Advance State</span>
                  </button>
                )}
              </div>

              {/* Live Animated Delivery GPS Radar & Telemetry HUD */}
              <div className="bg-slate-950 rounded-2xl p-4 text-white relative overflow-hidden border border-slate-800 shadow-xl">
                {/* HUD Header */}
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="text-slate-200 font-bold flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-orange-400 animate-pulse" />
                    GPS Radar Telemetry Feed
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> FIX 99.8%
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      40.7128° N, 74.0060° W
                    </span>
                  </div>
                </div>

                {/* SVG Route Visualization with Grid Overlay */}
                <div className="relative h-28 w-full bg-slate-900/90 rounded-xl overflow-hidden p-3 flex flex-col justify-between border border-slate-800/80">
                  {/* Subtle Grid Lines */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] opacity-30 pointer-events-none" />

                  {/* Road Path SVG */}
                  <div className="relative w-full h-14 flex items-center">
                    <svg className="w-full h-14" viewBox="0 0 500 60" fill="none">
                      {/* Waypoint circles */}
                      <circle cx="20" cy="30" r="10" fill="#f97316" fillOpacity="0.2" />
                      <circle cx="250" cy="20" r="4" fill="#64748b" />
                      <circle cx="360" cy="35" r="4" fill="#64748b" />
                      <circle cx="480" cy="30" r="10" fill="#10b981" fillOpacity="0.2" />

                      {/* Background track */}
                      <path
                        d="M 20 30 Q 150 10, 250 20 T 360 35 T 480 30"
                        stroke="#334155"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                      {/* Traveled track */}
                      <path
                        d="M 20 30 Q 150 10, 250 20 T 360 35 T 480 30"
                        stroke="#f97316"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="500"
                        strokeDashoffset={`${500 - (courierProgress / 100) * 460}`}
                        className="transition-all duration-700"
                      />
                    </svg>

                    {/* Start Point (Restaurant) */}
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <div className="w-7 h-7 rounded-full bg-orange-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-orange-500/50">
                        🍽️
                      </div>
                    </div>

                    {/* Animated Courier Marker */}
                    <div
                      style={{ left: `calc(${courierProgress * 0.88}% + 8px)` }}
                      className="absolute top-1/2 -translate-y-1/2 transition-all duration-700 -ml-3 z-10"
                    >
                      <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/60 ring-2 ring-emerald-300 animate-bounce">
                        <Bike className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Destination Point (Home) */}
                    <div className="absolute right-1 top-1/2 -translate-y-1/2">
                      <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-emerald-500/50">
                        🏠
                      </div>
                    </div>
                  </div>

                  {/* Telemetry HUD Gauges Bar */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800/80 text-[10px] font-mono">
                    <div className="flex items-center gap-1 text-slate-400">
                      <Gauge className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{activeTrackingOrder.status === 'DELIVERED' ? '0 km/h' : '32 km/h'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400">
                      <Compass className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{activeTrackingOrder.status === 'DELIVERED' ? 'Arrived' : '1.4 km left'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                      <span>{activeTrackingOrder.status === 'DELIVERED' ? 'Done' : '~8 min'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400 justify-end">
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>92%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
                  <span className="truncate max-w-[140px]">{activeTrackingOrder.restaurant_name}</span>
                  <span className="font-mono text-orange-400 font-bold">{courierProgress}% In Transit</span>
                  <span className="truncate max-w-[140px]">{activeTrackingOrder.delivery_address}</span>
                </div>
              </div>

              {/* Courier Profile & Communication Card */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={courier.avatar}
                      alt={courier.name}
                      className="w-11 h-11 rounded-xl object-cover bg-slate-200 ring-2 ring-orange-200"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-900">{courier.name}</h4>
                        <div className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                          {courier.rating}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {courier.vehicle} • <span className="font-mono text-slate-600">{courier.license_plate}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsChatOpen(o => !o)}
                      className={`flex items-center gap-1 border px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        isChatOpen 
                          ? 'bg-orange-600 text-white border-orange-600' 
                          : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{isChatOpen ? 'Hide Chat' : 'Driver Chat'}</span>
                    </button>

                    <button
                      onClick={handleCopyPhone}
                      className="flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 transition"
                      title="Call Courier"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{copiedPhone ? 'Copied!' : 'Call'}</span>
                    </button>
                  </div>
                </div>

                {/* In-App Live Driver Chat Panel */}
                {isChatOpen && (
                  <div className="border-t border-slate-200 pt-3 space-y-3 animate-fadeIn">
                    <div className="max-h-40 overflow-y-auto space-y-2 p-2 bg-white rounded-xl border border-slate-200 text-xs">
                      {messages.map(m => (
                        <div
                          key={m.id}
                          className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`px-3 py-1.5 rounded-xl max-w-[80%] ${
                              m.sender === 'user'
                                ? 'bg-orange-600 text-white rounded-br-xs'
                                : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                            }`}
                          >
                            {m.text}
                          </div>
                          <span className="text-[9px] text-slate-400 mt-0.5">{m.time}</span>
                        </div>
                      ))}
                    </div>

                    {/* Quick message pills */}
                    <div className="flex flex-wrap gap-1">
                      {['Please leave at door', 'Ring doorbell', 'Gate code is #1234', 'Thank you!'].map(prompt => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => handleSendMessage(prompt)}
                          className="text-[10px] px-2 py-0.5 bg-white hover:bg-orange-50 text-slate-600 hover:text-orange-600 border border-slate-200 rounded-full transition"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>

                    {/* Input field */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                        placeholder={`Message ${courier.name}...`}
                        className="flex-1 text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendMessage()}
                        disabled={!chatInput.trim()}
                        className="p-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white rounded-lg transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Restaurant & Address Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-700 mb-1">Restaurant Partner</div>
              <div className="font-semibold text-slate-900">{activeTrackingOrder.restaurant_name}</div>
              <div className="text-[11px] text-slate-500 font-mono">ID: {activeTrackingOrder.restaurant_id}</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="font-bold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-600" /> Delivery Address
              </div>
              <div className="text-slate-800 line-clamp-2">{activeTrackingOrder.delivery_address}</div>
            </div>
          </div>

          {/* Itemized Order Breakdown with Customizations */}
          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <div className="bg-slate-100/70 px-4 py-2 font-bold text-slate-700 flex justify-between">
              <span>Ordered Dishes & Customizations</span>
              <span>Qty × Price</span>
            </div>
            <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto p-2">
              {activeTrackingOrder.items.map((it, i) => (
                <div key={i} className="py-2.5 px-2 flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">{it.name}</div>
                    
                    {/* Customization Details */}
                    <div className="flex flex-wrap gap-1 mt-1">
                      {it.portionSize && it.portionSize !== 'Regular' && (
                        <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-medium">
                          {it.portionSize}
                        </span>
                      )}
                      {it.spiceLevel && (
                        <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-mono font-medium">
                          {it.spiceLevel}
                        </span>
                      )}
                      {it.customizations?.map((c, cIdx) => (
                        <span key={cIdx} className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.2 rounded">
                          +{c.optionName}
                        </span>
                      ))}
                    </div>

                    {it.instructions && (
                      <p className="text-[11px] text-amber-700 italic mt-1 bg-amber-50/80 px-2 py-0.5 rounded border border-amber-200/60 inline-block">
                        Note: {it.instructions}
                      </p>
                    )}
                  </div>

                  <div className="font-mono text-slate-700 font-semibold shrink-0 text-right">
                    {it.quantity} × ${it.price.toFixed(2)}
                    <span className="block text-slate-900 font-bold">${(it.quantity * it.price).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Inter-Service Telemetry Details */}
          <div className="p-3.5 bg-slate-900 text-slate-200 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between text-amber-400 font-bold border-b border-slate-800 pb-1.5">
              <span className="flex items-center gap-1.5">
                <Receipt className="w-4 h-4" /> Microservice Settlement Record
              </span>
              <span className="text-emerald-400 font-mono">{activeTrackingOrder.payment_status || 'SUCCESS'}</span>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-300">
              <div>
                <span className="text-slate-500 block">Payment ID:</span>
                {activeTrackingOrder.payment_id || 'N/A'}
              </div>
              <div>
                <span className="text-slate-500 block">Payment Method:</span>
                <span className="text-orange-300">{activeTrackingOrder.payment_method || 'CREDIT_CARD'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Surge Multiplier:</span>
                {activeTrackingOrder.surge_multiplier}x (${activeTrackingOrder.surge_fee.toFixed(2)})
              </div>
              <div>
                <span className="text-slate-500 block">Total Settled:</span>
                <span className="text-white font-bold">${activeTrackingOrder.total_amount.toFixed(2)}</span>
              </div>
              {activeTrackingOrder.promo_code && (
                <div className="col-span-2 pt-1 border-t border-slate-800 flex items-center justify-between text-emerald-400">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Promo Discount Applied:
                  </span>
                  <span>{activeTrackingOrder.promo_code} (-${activeTrackingOrder.discount_amount?.toFixed(2) || '0.00'})</span>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={() => setShowInvoice(true)}
            className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-bold underline"
          >
            <Printer className="w-3.5 h-3.5" /> View Tax Invoice

          </button>

          <button
            onClick={() => setActiveTrackingOrder(null)}
            className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-xs transition"
          >
            Done
          </button>
        </div>

      </div>

      {/* Itemized Thermal Order Receipt Modal */}
      {showInvoice && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 font-mono text-xs text-slate-900 animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setShowInvoice(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Receipt Header */}
            <div className="text-center border-b border-dashed border-slate-300 pb-4">
              <h2 className="text-base font-black uppercase tracking-wider">QuickBite Delivery</h2>
              <p className="text-[10px] text-slate-500 mt-0.5">Enterprise Order Orchestration</p>
              <p className="text-[10px] text-slate-400">Order #{activeTrackingOrder.order_id}</p>
              <p className="text-[10px] text-slate-400">Invoice: {activeTrackingOrder.invoice_no || `INV-${activeTrackingOrder.order_id}`}</p>
              <p className="text-[10px] text-slate-400">Date: {new Date(activeTrackingOrder.created_at).toLocaleString()}</p>
            </div>

            {/* Restaurant Info */}
            <div className="py-2.5 border-b border-dashed border-slate-300 text-[11px]">
              <div><strong>Merchant:</strong> {activeTrackingOrder.restaurant_name}</div>
              <div><strong>Customer:</strong> {activeTrackingOrder.user_name}</div>
              <div className="truncate"><strong>Destination:</strong> {activeTrackingOrder.delivery_address}</div>
            </div>

            {/* Line Items */}
            <div className="py-3 border-b border-dashed border-slate-300 space-y-1.5 text-[11px]">
              {activeTrackingOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span>${(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-3 border-b border-dashed border-slate-300 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${activeTrackingOrder.subtotal.toFixed(2)}</span>
              </div>
              {activeTrackingOrder.surge_fee > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Peak Surge Fee ({activeTrackingOrder.surge_multiplier}x):</span>
                  <span>+${activeTrackingOrder.surge_fee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery Charge:</span>
                <span>${activeTrackingOrder.delivery_fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>State & Local Tax:</span>
                <span>${activeTrackingOrder.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-1 border-t border-slate-300">
                <span>Total Settled:</span>
                <span>${activeTrackingOrder.total_amount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Record */}
            <div className="py-2.5 border-b border-dashed border-slate-300 text-[10px] space-y-0.5 text-slate-600">
              <div><strong>Payment Rail:</strong> {activeTrackingOrder.payment_method || 'DIGITAL_GATEWAY'}</div>
              <div><strong>Transaction Ref:</strong> {activeTrackingOrder.payment_id}</div>
              <div><strong>Status:</strong> {activeTrackingOrder.payment_status || 'SUCCESS'} (Feign Sync)</div>
            </div>

            {/* Receipt Footer & QR */}
            <div className="text-center pt-3 space-y-2">
              <div className="w-16 h-16 mx-auto bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                <QrCode className="w-12 h-12" />
              </div>
              <p className="text-[9px] text-slate-400">
                Valid electronic tax receipt • Eureka Instance Verified
              </p>
              <button
                onClick={() => window.print()}
                className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
