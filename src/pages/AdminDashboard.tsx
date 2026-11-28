import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/api';
import { useSystem } from '../context/SystemContext';
import { useOrder } from '../context/OrderContext';
import { BusinessAnalytics, Order, OrderStatus } from '../types';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Clock, 
  Store, 
  Percent, 
  AlertTriangle, 
  CheckCircle2, 
  RotateCcw, 
  Flame, 
  Zap, 
  Sliders, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ShieldAlert, 
  BarChart3, 
  Layers, 
  RefreshCw,
  Eye,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { 
    surgeActive, 
    surgeRate, 
    setSurgeRate, 
    toggleSurge, 
    maintenanceMode, 
    toggleMaintenanceMode,
    commissionRate,
    setCommissionRate,
    addToast,
    refreshTraces
  } = useSystem();

  const { orders, loadOrders, updateStatus } = useOrder();

  const [analytics, setAnalytics] = useState<BusinessAnalytics>(() => ApiService.getBusinessAnalytics());
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isGeneratingOrders, setIsGeneratingOrders] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const refreshAnalytics = () => {
    const updated = ApiService.getBusinessAnalytics();
    setAnalytics(updated);
  };

  useEffect(() => {
    refreshAnalytics();
    const interval = setInterval(refreshAnalytics, 4000);
    return () => clearInterval(interval);
  }, [orders]);

  const handleGenerateRush = async () => {
    setIsGeneratingOrders(true);
    addToast({
      type: 'info',
      title: 'Generating Synthetic Peak Dining Rush',
      message: 'Simulating 5 concurrent customer checkouts through Spring Cloud Gateway & Order Service...'
    });

    try {
      await ApiService.generateSyntheticRushOrders(5);
      await loadOrders();
      refreshTraces();
      refreshAnalytics();
      addToast({
        type: 'success',
        title: '5 Peak Rush Orders Generated',
        message: 'Order orchestrator processed orders with synchronous OpenFeign payment authorization.'
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingOrders(false);
    }
  };

  const handleAdminStatusOverride = async (orderId: string, newStatus: OrderStatus) => {
    await updateStatus(orderId, newStatus);
    await loadOrders();
    refreshAnalytics();
    addToast({
      type: 'warning',
      title: 'Admin State Override',
      message: `Order #${orderId} manually transitioned to ${newStatus}.`
    });
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.restaurant_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const maxHourlyOrders = Math.max(...analytics.hourlyVolume.map(h => h.orders), 1);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20 font-sans">
      
      {/* Top Admin Header */}
      <div className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-gradient-to-tr from-orange-600 via-amber-600 to-yellow-500 rounded-2xl shadow-lg shadow-orange-600/25 text-white">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Executive Admin Dashboard
                </h1>
                <span className="text-[10px] bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded-full font-mono font-bold">
                  PLATFORM BI v3.1
                </span>
                {maintenanceMode && (
                  <span className="text-[10px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
                    MAINTENANCE ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-Time Business Analytics, Order Volume Heatmaps, Partner Revenue Shares & Platform Governance
              </p>
            </div>
          </div>

          {/* Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleGenerateRush}
              disabled={isGeneratingOrders}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-lg ${
                isGeneratingOrders
                  ? 'bg-amber-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-500/20 active:scale-95'
              }`}
            >
              <Zap className="w-4 h-4 text-yellow-300" />
              <span>{isGeneratingOrders ? 'Simulating Peak Spikes...' : '⚡ Inject 5 Rush Orders'}</span>
            </button>

            <button
              onClick={toggleSurge}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition border ${
                surgeActive
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white border-transparent shadow-lg shadow-rose-600/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${surgeActive ? 'text-yellow-300 fill-yellow-300' : 'text-slate-400'}`} />
              <span>Surge: {surgeActive ? `${surgeRate.toFixed(2)}x` : 'OFF'}</span>
            </button>

            <button
              onClick={refreshAnalytics}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs border border-slate-700 transition"
              title="Refresh Analytics Metrics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">

        {/* Section 1: Executive KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Platform GMV */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Gross Merchandise Value
              </span>
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                ${analytics.gmv.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs font-bold text-emerald-400 flex items-center">
                <ArrowUpRight className="w-3.5 h-3.5" /> +18.4%
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Includes ${analytics.surgeEarnings.toFixed(2)} peak surge dining fees
            </p>
          </div>

          {/* Card 2: Net Platform Revenue */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Net Platform Revenue
              </span>
              <div className="p-2 bg-orange-500/10 text-orange-400 rounded-xl border border-orange-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                ${analytics.netRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xs font-mono text-orange-400 bg-orange-500/20 px-1.5 py-0.2 rounded font-bold">
                {analytics.platformCommissionRate}% Comm
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Commission share + 50% peak dining rush split
            </p>
          </div>

          {/* Card 3: Orders Lifecycle */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Orders Processed
              </span>
              <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl border border-sky-500/20">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {analytics.totalOrders}
              </span>
              <span className="text-xs font-bold text-sky-400">
                {analytics.activeOrders} active
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
              <span className="text-emerald-400 font-bold">✓ {analytics.completedOrders} Delivered</span>
              <span className="text-rose-400 font-bold">✕ {analytics.rejectedOrders} Cancelled</span>
            </div>
          </div>

          {/* Card 4: Fulfillment Speed */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl relative overflow-hidden group">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Avg Fulfillment Speed
              </span>
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {analytics.avgPrepTimeMin}m
              </span>
              <span className="text-xs text-slate-400">
                prep + {analytics.avgDeliveryTimeMin}m courier
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Average Order Value (AOV): <strong className="text-white">${analytics.aov.toFixed(2)}</strong>
            </p>
          </div>

        </div>

        {/* Section 2: Peak Hour Heatmap & Platform Governance Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Hourly Volume Distribution Chart (2 cols) */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-orange-400" />
                  <span>24-Hour Peak Dining Volume & Surge Distribution</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Hourly order frequency displaying demand-driven rush spikes (Lunch: 12:00-14:00, Dinner: 18:00-21:00)
                </p>
              </div>

              <div className="flex items-center gap-3 text-[11px]">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> Surge Rush Hours
                </span>
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-slate-700" /> Regular Hours
                </span>
              </div>
            </div>

            {/* Visual Bar Graph */}
            <div className="pt-6 pb-2">
              <div className="flex items-end justify-between gap-1.5 h-44">
                {analytics.hourlyVolume.map(pt => {
                  const heightPercent = Math.round((pt.orders / maxHourlyOrders) * 100);
                  return (
                    <div key={pt.hour} className="flex-1 flex flex-col items-center gap-2 group relative">
                      {/* Tooltip on hover */}
                      <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-slate-950 text-white border border-slate-700 px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap z-20 shadow-lg">
                        {pt.orders} orders (${pt.revenue}) {pt.surgeActive ? '🔥 Surge' : ''}
                      </div>

                      {/* Bar */}
                      <div className="w-full bg-slate-800/80 rounded-t-md flex items-end justify-center h-36 overflow-hidden">
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-md transition-all duration-500 group-hover:brightness-125 ${
                            pt.surgeActive 
                              ? 'bg-gradient-to-t from-rose-600 to-amber-500' 
                              : 'bg-gradient-to-t from-slate-700 to-slate-500'
                          }`}
                        />
                      </div>

                      {/* Label */}
                      <span className="text-[9px] font-mono text-slate-400 group-hover:text-white transition">
                        {pt.hour.split(':')[0]}h
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Platform Governance & Global Controls (1 col) */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>Platform Governance Controls</span>
              </h2>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold">
                ROOT ADMIN
              </span>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* Maintenance Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-200">System Maintenance Mode</div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Disables customer storefront checkout</p>
                </div>
                <button
                  onClick={toggleMaintenanceMode}
                  className={`w-12 h-6 rounded-full p-1 transition cursor-pointer ${
                    maintenanceMode ? 'bg-rose-600' : 'bg-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {/* Commission Rate Slider */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">Platform Commission Share</span>
                  <span className="font-mono font-bold text-orange-400 text-sm">{commissionRate}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={commissionRate}
                  onChange={e => setCommissionRate(parseInt(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>5% (Partner subsidy)</span>
                  <span>30% (Aggressive)</span>
                </div>
              </div>

              {/* Dynamic Surge Cap */}
              <div className="p-3.5 rounded-xl bg-slate-800/70 border border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">Peak Dining Surge Rate</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">{surgeRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="2.5"
                  step="0.05"
                  value={surgeRate}
                  onChange={e => setSurgeRate(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>1.0x (Off)</span>
                  <span>2.5x (Super Peak)</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Section 3: Restaurant Partner Performance Leaderboard & Cuisine Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Leaderboard Table (2 cols) */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Store className="w-4 h-4 text-amber-400" />
                  <span>Restaurant Partner Performance Leaderboard</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Ranked by order throughput, total revenue settlement, kitchen prep velocity, and stock health
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Restaurant Partner</th>
                    <th className="py-3 px-4 text-center">Orders</th>
                    <th className="py-3 px-4 text-right">Gross GMV</th>
                    <th className="py-3 px-4 text-right">Platform Fee ({commissionRate}%)</th>
                    <th className="py-3 px-4 text-center">Avg Prep</th>
                    <th className="py-3 px-4 text-center">Stock Health</th>
                    <th className="py-3 px-4 text-center">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-[11px]">
                  {analytics.topRestaurants.map((rest, idx) => (
                    <tr key={rest.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-mono">
                          #{idx + 1}
                        </span>
                        {rest.name}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-300">
                        {rest.orders}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                        ${rest.revenue.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-orange-400 font-semibold">
                        ${Math.round(rest.revenue * (commissionRate / 100)).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-300 font-mono">
                        {rest.avgPrepTimeMin}m
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rest.inStockRate >= 95 
                            ? 'bg-emerald-500/20 text-emerald-400' 
                            : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {rest.inStockRate}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-yellow-400 font-bold">
                        ★ {rest.rating}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cuisine Share Distribution (1 col) */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>Cuisine Share Distribution</span>
            </h2>

            <div className="space-y-3.5">
              {analytics.cuisineStats.map(c => (
                <div key={c.cuisine} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{c.cuisine}</span>
                    <span className="font-mono text-slate-400">{c.percentage}% ({c.orderCount} orders)</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div 
                      style={{ width: `${c.percentage}%` }}
                      className="bg-gradient-to-r from-orange-500 to-amber-400 h-full rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Section 4: Live Real-Time Platform Order Stream */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-sky-400" />
                <span>Live System Order Orchestration Stream</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time transactions flowing through API Gateway with one-click admin state transitions and override
              </p>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Order ID, Customer, Partner..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-slate-800 text-slate-200 pl-8 pr-3 py-1.5 rounded-xl text-xs border border-slate-700 focus:outline-hidden focus:border-orange-500 w-52 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-slate-800 text-slate-300 px-3 py-1.5 rounded-xl text-xs border border-slate-700 focus:outline-hidden"
              >
                <option value="ALL">All Statuses</option>
                <option value="PLACED">Placed</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PREPARING">Preparing</option>
                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                <option value="DELIVERED">Delivered</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {/* Orders Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Restaurant</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Surge Fee</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Courier</th>
                  <th className="py-3 px-4 text-center">Admin Override Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-[11px] font-mono">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 font-sans">
                      No orders found matching your search filters.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.slice(0, 15).map(o => (
                    <tr key={o.order_id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-bold text-orange-400">
                        {o.order_id}
                      </td>
                      <td className="py-3 px-4 font-sans text-slate-300">
                        {o.user_name}
                      </td>
                      <td className="py-3 px-4 font-sans text-slate-200">
                        {o.restaurant_name}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-400">
                        ${o.total_amount.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-center text-amber-400">
                        {o.surge_fee > 0 ? `+$${o.surge_fee.toFixed(2)}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          o.status === 'DELIVERED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                          o.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                          o.status === 'OUT_FOR_DELIVERY' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :
                          'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        }`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-sans text-slate-400 text-[10px]">
                        {o.courier?.name || 'Pending assignment'}
                      </td>
                      <td className="py-3 px-4 text-center font-sans">
                        <div className="flex items-center justify-center gap-1">
                          {o.status !== 'DELIVERED' && o.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleAdminStatusOverride(o.order_id, 'DELIVERED')}
                              className="px-2 py-0.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 rounded text-[10px] font-bold transition"
                              title="Force mark as Delivered"
                            >
                              Force Complete
                            </button>
                          )}
                          {o.status !== 'REJECTED' && (
                            <button
                              onClick={() => handleAdminStatusOverride(o.order_id, 'REJECTED')}
                              className="px-2 py-0.5 bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/40 rounded text-[10px] font-bold transition"
                              title="Trigger Admin Refund / Cancellation"
                            >
                              Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
