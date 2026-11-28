import React, { useState, useEffect, useMemo } from 'react';
import { Order, OrderStatus } from '../../types';
import { useOrder } from '../../context/OrderContext';
import { useSystem } from '../../context/SystemContext';
import { 
  ChefHat, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Flame, 
  Maximize2, 
  Minimize2, 
  Volume2, 
  VolumeX, 
  Check,
  RefreshCw,
  Sparkles,
  Utensils
} from 'lucide-react';

interface KitchenDisplaySystemProps {
  restaurantId: string;
  restaurantName: string;
  onClose: () => void;
}

export const KitchenDisplaySystem: React.FC<KitchenDisplaySystemProps> = ({
  restaurantId,
  restaurantName,
  onClose,
}) => {
  const { orders, updateStatus } = useOrder();
  const { addToast } = useSystem();

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [selectedStation, setSelectedStation] = useState<string>('ALL');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Live digital clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter orders for this restaurant that are in active kitchen pipeline
  const kitchenOrders = useMemo(() => {
    return orders
      .filter(o => o.restaurant_id === restaurantId && (o.status === 'ACCEPTED' || o.status === 'PREPARING' || o.status === 'READY_FOR_PICKUP'))
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }, [orders, restaurantId]);

  // Play audio chime using Web Audio API
  const playChime = (type: 'action' | 'alert') => {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'action') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch {
      // Audio context may be restricted by browser policy
    }
  };

  const toggleCheckItem = (orderId: string, itemIdx: number) => {
    const key = `${orderId}-${itemIdx}`;
    setCheckedItems(prev => ({ ...prev, [key]: !prev[key] }));
    playChime('action');
  };

  const handleAdvanceStatus = async (orderId: string, currentStatus: OrderStatus) => {
    playChime('action');
    if (currentStatus === 'ACCEPTED') {
      await updateStatus(orderId, 'PREPARING');
      addToast({
        type: 'info',
        title: 'Order Cooking',
        message: `Order #${orderId} moved to active prep station.`
      });
    } else if (currentStatus === 'PREPARING') {
      await updateStatus(orderId, 'READY_FOR_PICKUP');
      addToast({
        type: 'success',
        title: 'Order Ready for Expediter',
        message: `Order #${orderId} staged for courier pickup.`
      });
    } else if (currentStatus === 'READY_FOR_PICKUP') {
      await updateStatus(orderId, 'OUT_FOR_DELIVERY');
      addToast({
        type: 'success',
        title: 'Courier Dispatched',
        message: `Order #${orderId} handed over to delivery driver.`
      });
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  // Calculate elapsed time in minutes
  const getElapsedMinutes = (dateStr: string) => {
    const diffMs = currentTime.getTime() - new Date(dateStr).getTime();
    return Math.max(0, Math.floor(diffMs / 60000));
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950 text-neutral-100 flex flex-col font-sans select-none overflow-hidden">
      {/* Top Industrial Header Bar */}
      <header className="h-16 px-6 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between shrink-0 shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-amber-400">
            <ChefHat className="w-6 h-6 stroke-[2.5]" />
            <span className="font-extrabold text-lg tracking-wider uppercase">KDS Live</span>
          </div>
          <div className="h-5 w-px bg-neutral-700" />
          <div className="text-sm font-semibold text-neutral-300">
            {restaurantName}
          </div>
          <div className="hidden md:flex items-center gap-2">
            {['ALL', 'GRILL', 'OVEN', 'FRY', 'EXPEDITE'].map(st => (
              <button
                key={st}
                onClick={() => setSelectedStation(st)}
                className={`text-xs px-2.5 py-1 rounded-md font-bold transition ${
                  selectedStation === st 
                    ? 'bg-amber-500 text-neutral-950' 
                    : 'bg-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Center Clock */}
        <div className="flex items-center gap-2 bg-neutral-950/80 px-4 py-1.5 rounded-xl border border-neutral-800">
          <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
          <span className="font-mono text-base sm:text-lg font-bold text-amber-400 tracking-widest">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-3">
          <div className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1 rounded-lg font-mono font-bold">
            {kitchenOrders.length} Active Tickets
          </div>

          <button
            type="button"
            onClick={() => setSoundEnabled(v => !v)}
            title={soundEnabled ? 'Mute Kitchen Audio' : 'Unmute Kitchen Audio'}
            className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-neutral-500" />}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-red-950/80 border border-red-800/80 hover:bg-red-900 text-red-200 text-xs font-bold transition"
          >
            Exit KDS
          </button>
        </div>
      </header>

      {/* Main Order Grid */}
      <main className="flex-1 p-4 sm:p-6 overflow-x-auto overflow-y-auto bg-neutral-950">
        {kitchenOrders.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-600 mb-4">
              <Utensils className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-neutral-300">All Kitchen Orders Clear!</h3>
            <p className="text-sm text-neutral-500 max-w-sm mt-1">
              The kitchen rail is currently empty. New inbound tickets dispatched from the API Gateway will chime and appear here in real-time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 auto-rows-max">
            {kitchenOrders.map(order => {
              const elapsed = getElapsedMinutes(order.created_at);
              const isUrgent = elapsed >= 15;
              const isWarning = elapsed >= 8 && elapsed < 15;

              return (
                <div 
                  key={order.order_id}
                  className={`rounded-2xl border flex flex-col overflow-hidden shadow-xl transition-all ${
                    isUrgent 
                      ? 'border-red-600/80 bg-neutral-900/95 ring-1 ring-red-500/50' 
                      : isWarning 
                        ? 'border-amber-600/80 bg-neutral-900/95' 
                        : 'border-neutral-800 bg-neutral-900/90'
                  }`}
                >
                  {/* Card Header */}
                  <div className={`px-4 py-3 border-b flex items-center justify-between ${
                    isUrgent 
                      ? 'bg-red-950/60 border-red-800/80 text-red-200' 
                      : isWarning 
                        ? 'bg-amber-950/50 border-amber-800/80 text-amber-200' 
                        : 'bg-neutral-800/80 border-neutral-700/80 text-neutral-200'
                  }`}>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-lg text-white">#{order.order_id}</span>
                        <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-md ${
                          order.status === 'READY_FOR_PICKUP'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : order.status === 'PREPARING'
                              ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <span className="text-xs text-neutral-400 font-medium">{order.user_name}</span>
                    </div>

                    {/* Elapsed Time Badge */}
                    <div className="flex flex-col items-end">
                      <div className={`flex items-center gap-1 font-mono font-bold text-sm px-2.5 py-1 rounded-lg ${
                        isUrgent
                          ? 'bg-red-600 text-white animate-pulse'
                          : isWarning
                            ? 'bg-amber-500 text-neutral-950'
                            : 'bg-neutral-800 text-neutral-300'
                      }`}>
                        {isUrgent && <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{elapsed}m elapsed</span>
                      </div>
                      <span className="text-[10px] text-neutral-400 mt-0.5">ETA {order.estimated_delivery_time}</span>
                    </div>
                  </div>

                  {/* Item Checklist */}
                  <div className="p-4 flex-1 space-y-3 overflow-y-auto max-h-64">
                    {order.items.map((item, idx) => {
                      const isChecked = checkedItems[`${order.order_id}-${idx}`] || false;
                      return (
                        <div
                          key={idx}
                          onClick={() => toggleCheckItem(order.order_id, idx)}
                          className={`p-2.5 rounded-xl border cursor-pointer transition flex items-start justify-between gap-3 ${
                            isChecked
                              ? 'bg-neutral-950/60 border-neutral-800/80 opacity-50'
                              : 'bg-neutral-950 border-neutral-800 hover:border-neutral-700'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className={`w-5 h-5 mt-0.5 rounded flex items-center justify-center border shrink-0 transition ${
                              isChecked
                                ? 'bg-emerald-500 border-emerald-500 text-neutral-950'
                                : 'border-neutral-700 bg-neutral-900'
                            }`}>
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className={`font-mono font-bold text-sm ${isChecked ? 'line-through text-neutral-500' : 'text-white'}`}>
                                  {item.quantity}x
                                </span>
                                <span className={`font-semibold text-sm ${isChecked ? 'line-through text-neutral-500' : 'text-neutral-100'}`}>
                                  {item.name}
                                </span>
                              </div>

                              {/* Customization Badges */}
                              <div className="flex flex-wrap gap-1 mt-1">
                                {item.portionSize && item.portionSize !== 'Regular' && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono">
                                    {item.portionSize}
                                  </span>
                                )}
                                {item.spiceLevel && (
                                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 font-mono">
                                    {item.spiceLevel}
                                  </span>
                                )}
                                {item.customizations?.map((c, cIdx) => (
                                  <span key={cIdx} className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 border border-neutral-700">
                                    +{c.optionName}
                                  </span>
                                ))}
                              </div>

                              {item.instructions && (
                                <p className="text-xs text-amber-400 bg-amber-950/40 border border-amber-800/40 rounded px-2 py-0.5 mt-1.5 italic">
                                  "{item.instructions}"
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Action Footer */}
                  <div className="p-3 bg-neutral-950/90 border-t border-neutral-800/90 flex items-center gap-2">
                    {order.status === 'ACCEPTED' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order.order_id, order.status)}
                        className="w-full py-2.5 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-md shadow-orange-950/30"
                      >
                        <Flame className="w-4 h-4" /> Start Cooking
                      </button>
                    )}

                    {order.status === 'PREPARING' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order.order_id, order.status)}
                        className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-md shadow-emerald-950/30"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Mark Order Ready
                      </button>
                    )}

                    {order.status === 'READY_FOR_PICKUP' && (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(order.order_id, order.status)}
                        className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-md shadow-blue-950/30"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Dispatch Courier
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
