import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/api';
import { useOrder } from '../context/OrderContext';
import { useSystem } from '../context/SystemContext';
import { 
  DeliveryOffer, 
  DeliveryTask, 
  DeliveryStatus, 
  RiderProfile 
} from '../types';
import { 
  Bike, 
  Navigation, 
  MapPin, 
  Phone, 
  DollarSign, 
  Star, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Power, 
  Compass, 
  Gauge, 
  BatteryCharging, 
  ChevronRight, 
  AlertCircle,
  PackageCheck,
  Send,
  Radio,
  Flame,
  UserCheck
} from 'lucide-react';

export const DeliveryPortal: React.FC = () => {
  const { loadOrders } = useOrder();
  const { addToast } = useSystem();

  const [profile, setProfile] = useState<RiderProfile>(() => ApiService.getRiderProfile());
  const [offers, setOffers] = useState<DeliveryOffer[]>(() => ApiService.getDeliveryOffers());
  const [activeTasks, setActiveTasks] = useState<DeliveryTask[]>(() => ApiService.getActiveDeliveryTasks());
  const [selectedTask, setSelectedTask] = useState<DeliveryTask | null>(() => {
    const tasks = ApiService.getActiveDeliveryTasks();
    return tasks.length > 0 ? tasks[0] : null;
  });

  const [isAccepting, setIsAccepting] = useState<boolean>(false);
  const [verificationInput, setVerificationInput] = useState<string>('');
  const [simulatedSpeed, setSimulatedSpeed] = useState<number>(34);

  // Sync offers and active tasks
  const refreshDeliveryData = () => {
    setProfile(ApiService.getRiderProfile());
    setOffers(ApiService.getDeliveryOffers());
    const tasks = ApiService.getActiveDeliveryTasks();
    setActiveTasks(tasks);
    if (!selectedTask && tasks.length > 0) {
      setSelectedTask(tasks[0]);
    } else if (selectedTask) {
      const updated = tasks.find(t => t.taskId === selectedTask.taskId);
      if (updated) setSelectedTask(updated);
    }
  };

  useEffect(() => {
    refreshDeliveryData();
    const interval = setInterval(refreshDeliveryData, 3500);
    return () => clearInterval(interval);
  }, [selectedTask]);

  // Live GPS speed fluctuation
  useEffect(() => {
    if (!selectedTask || selectedTask.status === 'DELIVERED') return;
    const speedInterval = setInterval(() => {
      setSimulatedSpeed(Math.floor(28 + Math.random() * 14));
    }, 2000);
    return () => clearInterval(speedInterval);
  }, [selectedTask]);

  const toggleOnline = () => {
    const next = !profile.isOnline;
    const updated = ApiService.updateRiderProfile({ isOnline: next });
    setProfile(updated);
    addToast({
      type: next ? 'success' : 'info',
      title: next ? 'You are now ONLINE' : 'You are now OFFLINE',
      message: next ? 'Ready to receive inbound delivery dispatches.' : 'Shift paused. You will not receive new offers.'
    });
  };

  const handleAcceptOffer = async (offerId: string) => {
    setIsAccepting(true);
    try {
      const task = await ApiService.acceptDeliveryOffer(offerId, profile.name);
      if (task) {
        setSelectedTask(task);
        refreshDeliveryData();
        await loadOrders();
        addToast({
          type: 'success',
          title: 'Delivery Offer Accepted!',
          message: `Proceeding to ${task.order.restaurant_name} for order pickup.`
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDeclineOffer = async (offerId: string) => {
    await ApiService.rejectDeliveryOffer(offerId);
    refreshDeliveryData();
    addToast({
      type: 'info',
      title: 'Offer Declined',
      message: 'Dispatch offer returned to pool for nearby courier re-routing.'
    });
  };

  const handleAdvanceTask = async (nextStatus: DeliveryStatus) => {
    if (!selectedTask) return;

    const remaining = Math.max(0, Number((selectedTask.distanceRemainingKm - 0.9).toFixed(1)));
    const updated = await ApiService.updateDeliveryTaskStatus(
      selectedTask.taskId, 
      nextStatus, 
      simulatedSpeed, 
      remaining
    );

    if (updated) {
      setSelectedTask(updated);
      refreshDeliveryData();
      await loadOrders();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24 font-sans">
      
      {/* Top Banner Header */}
      <div className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <Bike className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  QuickBite Courier Dispatch Module
                </h1>
                <span className="text-[10px] bg-sky-500/20 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded-full font-mono font-bold">
                  TELEMETRY v3.1
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Live Courier Order Dispatch Radar • Real-Time GPS Tracking • Automated Step-by-Step Handover
              </p>
            </div>
          </div>

          {/* Shift Toggle & Driver Status */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-4 py-2 rounded-2xl">
              <img 
                src={profile.avatar} 
                alt={profile.name} 
                className="w-9 h-9 rounded-xl object-cover border border-slate-700" 
              />
              <div className="text-left">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>{profile.name}</span>
                  <span className="text-yellow-400 text-[10px] flex items-center font-mono">
                    <Star className="w-3 h-3 fill-yellow-400" /> {profile.rating}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {profile.vehicle} • {profile.licensePlate}
                </div>
              </div>
            </div>

            <button
              onClick={toggleOnline}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-lg ${
                profile.isOnline
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{profile.isOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </button>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Section 1: Rider Shift Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Today's Earnings</span>
            <div className="mt-1 text-2xl font-black text-emerald-400">
              ${profile.earningsToday.toFixed(2)}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">+ Base + Surge Rush + Tips</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Completed Trips</span>
            <div className="mt-1 text-2xl font-black text-white">
              {profile.completedToday}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">100% on-time rate</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Distance Travelled</span>
            <div className="mt-1 text-2xl font-black text-sky-400">
              {profile.totalDistanceKm} km
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Eco electric battery: 88%</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Acceptance Rate</span>
            <div className="mt-1 text-2xl font-black text-amber-400">
              {profile.acceptanceRate}%
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Premier Tier Courier</p>
          </div>
        </div>

        {/* Section 2: Inbound Order Dispatch Offers Radar */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-sky-400 animate-pulse" />
              <h2 className="text-base font-bold text-white">
                Live Inbound Dispatch Offers Radar
              </h2>
              {offers.length > 0 && (
                <span className="bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {offers.length} AVAILABLE
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Auto-refreshed every 3s
            </span>
          </div>

          {!profile.isOnline ? (
            <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
              <Power className="w-8 h-8 text-slate-600 mx-auto" />
              <div className="text-sm font-bold text-slate-300">You are currently Offline</div>
              <p className="text-xs text-slate-500">Toggle your shift status to ONLINE above to receive inbound delivery assignments.</p>
            </div>
          ) : offers.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center space-y-2">
              <Compass className="w-8 h-8 text-sky-500 animate-spin mx-auto" />
              <div className="text-sm font-bold text-slate-300">Scanning for Nearby Restaurant Orders...</div>
              <p className="text-xs text-slate-500">You will be alerted instantly via WebSocket when a new delivery offer is dispatched.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {offers.map(offer => (
                <div 
                  key={offer.offerId}
                  className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/80 border border-sky-500/40 shadow-xl space-y-4 relative overflow-hidden"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-2 py-0.5 rounded font-bold">
                          {offer.orderId}
                        </span>
                        {offer.surgeBonus > 0 && (
                          <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                            <Flame className="w-3 h-3 text-amber-400 fill-amber-400" /> +${offer.surgeBonus.toFixed(2)} Surge
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white mt-1">
                        {offer.restaurantName}
                      </h3>
                    </div>

                    <div className="text-right">
                      <div className="text-xl font-black text-emerald-400">
                        ${offer.totalPayout.toFixed(2)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Base ${offer.baseEarnings} + Tip ${offer.tipAmount}
                      </div>
                    </div>
                  </div>

                  {/* Route details */}
                  <div className="space-y-2 text-xs text-slate-300">
                    <div className="flex items-start gap-2">
                      <span className="w-2 h-2 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                      <div>
                        <span className="text-slate-400 text-[10px] uppercase font-bold">Pickup:</span>
                        <p className="text-slate-200">{offer.pickupAddress}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                      <div>
                        <span className="text-slate-400 text-[10px] uppercase font-bold">Dropoff to {offer.customerName}:</span>
                        <p className="text-slate-200">{offer.deliveryAddress}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-400">
                    <div className="flex items-center gap-3">
                      <span>📏 {offer.distanceKm} km trip</span>
                      <span>⏱ ~{offer.estimatedMinutes} mins</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeclineOffer(offer.offerId)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition text-xs font-semibold"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => handleAcceptOffer(offer.offerId)}
                        disabled={isAccepting}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold transition text-xs shadow-md shadow-sky-500/20 active:scale-95 cursor-pointer"
                      >
                        Accept Delivery (${offer.totalPayout.toFixed(2)})
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 3: Active Delivery Workflow & Live GPS Radar */}
        {selectedTask && (
          <div className="p-6 rounded-2xl bg-slate-900 border-2 border-sky-500/50 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-sky-500/20 text-sky-400 font-mono px-2 py-0.5 rounded font-bold">
                    ACTIVE TASK #{selectedTask.taskId}
                  </span>
                  <span className="text-xs font-bold text-white">
                    Order {selectedTask.orderId}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedTask.order.restaurant_name} ➔ {selectedTask.order.user_name}
                </h3>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-400 font-mono text-xs font-bold border border-sky-500/30">
                  {selectedTask.status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            {/* Step-by-Step Delivery Progress Tracker */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { 
                  id: 'HEADING_TO_RESTAURANT', 
                  label: '1. Drive to Kitchen', 
                  completed: ['ARRIVED_AT_RESTAURANT', 'PICKED_UP', 'EN_ROUTE_TO_CUSTOMER', 'ARRIVED_AT_CUSTOMER', 'DELIVERED'].includes(selectedTask.status),
                  active: selectedTask.status === 'HEADING_TO_RESTAURANT'
                },
                { 
                  id: 'ARRIVED_AT_RESTAURANT', 
                  label: '2. Verify & Pickup', 
                  completed: ['PICKED_UP', 'EN_ROUTE_TO_CUSTOMER', 'ARRIVED_AT_CUSTOMER', 'DELIVERED'].includes(selectedTask.status),
                  active: selectedTask.status === 'ARRIVED_AT_RESTAURANT'
                },
                { 
                  id: 'EN_ROUTE_TO_CUSTOMER', 
                  label: '3. En Route to Dropoff', 
                  completed: ['ARRIVED_AT_CUSTOMER', 'DELIVERED'].includes(selectedTask.status),
                  active: selectedTask.status === 'EN_ROUTE_TO_CUSTOMER'
                },
                { 
                  id: 'DELIVERED', 
                  label: '4. Handover Complete', 
                  completed: selectedTask.status === 'DELIVERED',
                  active: selectedTask.status === 'ARRIVED_AT_CUSTOMER' || selectedTask.status === 'DELIVERED'
                },
              ].map(step => (
                <div
                  key={step.id}
                  className={`p-3 rounded-xl border text-xs transition ${
                    step.completed
                      ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300'
                      : step.active
                      ? 'bg-sky-950/60 border-sky-500 text-white shadow-md'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{step.label}</span>
                    {step.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive GPS Telemetry & Navigation Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Simulated Map / Radar Screen (2 cols) */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-950 border border-slate-800 relative overflow-hidden flex flex-col justify-between min-h-[260px]">
                
                {/* Radar Grid overlay background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:2rem_2rem] opacity-30" />
                
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      GPS SATELLITE LOCK: ACTIVE (37.7749° N, 122.4194° W)
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="text-sky-400 font-bold flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5" /> {simulatedSpeed} km/h
                    </span>
                    <span className="text-slate-400">
                      ETA: {selectedTask.etaMinutes}m
                    </span>
                  </div>
                </div>

                {/* Graphical Simulated Route Visualization */}
                <div className="relative z-10 py-8 px-4 flex items-center justify-between">
                  
                  {/* Node 1: Restaurant */}
                  <div className="text-center space-y-1">
                    <div className="w-10 h-10 rounded-2xl bg-orange-600/30 border border-orange-500 flex items-center justify-center text-orange-400 mx-auto">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] font-bold text-slate-200">Kitchen</div>
                    <div className="text-[9px] text-slate-400">{selectedTask.order.restaurant_name}</div>
                  </div>

                  {/* Route Line & Moving Courier Pin */}
                  <div className="flex-1 mx-6 relative">
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        style={{ 
                          width: selectedTask.status === 'HEADING_TO_RESTAURANT' ? '25%' :
                            selectedTask.status === 'ARRIVED_AT_RESTAURANT' ? '45%' :
                            selectedTask.status === 'EN_ROUTE_TO_CUSTOMER' ? '75%' : '100%'
                        }}
                        className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-700" 
                      />
                    </div>
                    
                    <div className="text-center mt-2 text-[10px] font-mono text-sky-400 font-bold">
                      {selectedTask.distanceRemainingKm} km remaining
                    </div>
                  </div>

                  {/* Node 2: Customer */}
                  <div className="text-center space-y-1">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600/30 border border-emerald-500 flex items-center justify-center text-emerald-400 mx-auto">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] font-bold text-slate-200">Customer</div>
                    <div className="text-[9px] text-slate-400">{selectedTask.order.user_name}</div>
                  </div>

                </div>

                {/* Bottom Route Bar */}
                <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-sky-400" />
                    <span>Dropoff: <strong>{selectedTask.order.delivery_address}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-sky-400 hover:underline cursor-pointer">+1 (555) 392-8119</span>
                  </div>
                </div>

              </div>

              {/* Action Controls Panel (1 col) */}
              <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Workflow Actions
                  </h4>

                  {selectedTask.status === 'HEADING_TO_RESTAURANT' && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300">
                        Drive to <strong>{selectedTask.order.restaurant_name}</strong>. Notify kitchen upon arrival.
                      </p>
                      <button
                        onClick={() => handleAdvanceTask('ARRIVED_AT_RESTAURANT')}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg transition"
                      >
                        ✓ Mark Arrived at Kitchen
                      </button>
                    </div>
                  )}

                  {selectedTask.status === 'ARRIVED_AT_RESTAURANT' && (
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 text-xs space-y-1">
                        <span className="text-[10px] text-slate-400">Kitchen Pickup Code:</span>
                        <div className="font-mono text-base font-bold text-amber-400">
                          QB-{selectedTask.verificationCode}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {selectedTask.order.items.length} items to collect
                        </div>
                      </div>
                      <button
                        onClick={() => handleAdvanceTask('EN_ROUTE_TO_CUSTOMER')}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition"
                      >
                        ✓ Confirm Order Picked Up & Start Delivery
                      </button>
                    </div>
                  )}

                  {selectedTask.status === 'EN_ROUTE_TO_CUSTOMER' && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300">
                        En route to customer dropoff address: <strong>{selectedTask.order.delivery_address}</strong>
                      </p>
                      <button
                        onClick={() => handleAdvanceTask('ARRIVED_AT_CUSTOMER')}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg transition"
                      >
                        ✓ Mark Arrived at Customer Door
                      </button>
                    </div>
                  )}

                  {selectedTask.status === 'ARRIVED_AT_CUSTOMER' && (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300">
                        Hand over package to <strong>{selectedTask.order.user_name}</strong> and collect signature.
                      </p>
                      <button
                        onClick={() => handleAdvanceTask('DELIVERED')}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 transition"
                      >
                        🎉 Complete Handover (Collect Payout)
                      </button>
                    </div>
                  )}

                  {selectedTask.status === 'DELIVERED' && (
                    <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-center space-y-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <div className="text-sm font-bold text-white">Delivery Completed!</div>
                      <p className="text-xs text-slate-400">Order fulfilled and customer charged. Payout added to your wallet.</p>
                    </div>
                  )}
                </div>

                <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 text-xs">
                  <div className="text-slate-400 text-[10px]">Order Summary</div>
                  <div className="font-bold text-white">{selectedTask.order.items.length} Dishes • Total ${selectedTask.order.total_amount.toFixed(2)}</div>
                  <div className="text-emerald-400 text-[10px] mt-0.5">Payment Authorized via Eureka Feign</div>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
};
