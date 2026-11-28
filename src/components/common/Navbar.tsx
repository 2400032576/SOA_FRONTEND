import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useOrder } from '../../context/OrderContext';
import { useSystem } from '../../context/SystemContext';
import { AppView } from '../../types';
import { 
  ShoppingBag, 
  Server, 
  UtensilsCrossed, 
  Compass, 
  User as UserIcon,
  Shield,
  Bell,
  Flame,
  Sparkles,
  Bike,
  BarChart3
} from 'lucide-react';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  onOpenAI?: () => void;
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  currentView, 
  onNavigate, 
  onOpenAuth, 
  onOpenAI,
  onOpenNotifications 
}) => {
  const { user } = useAuth();
  const { itemCount, subtotal, setIsCartOpen } = useCart();
  const { inboundOrders } = useOrder();
  const { surgeActive, toggleSurge, unreadNotificationsCount, wsConnectionState } = useSystem();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] transition">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-8 lg:gap-10">
            <button
              onClick={() => onNavigate('CUSTOMER')}
              className="flex items-center gap-3.5 sm:gap-4 text-left group shrink-0 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-2xl transition"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-orange-500/30 transition-all duration-200">
                <UtensilsCrossed className="w-5.5 h-5.5 text-white stroke-[2.25]" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 leading-none">
                  Quick<span className="text-orange-600">Bite</span>
                </span>
                <p className="text-xs font-medium text-slate-500 tracking-normal mt-1 hidden sm:block leading-none">
                  Demand-Driven Order Orchestration
                </p>
              </div>
            </button>

            {/* Navigation Tabs */}
            <nav className="hidden xl:flex items-center gap-1.5">
              <button
                onClick={() => onNavigate('CUSTOMER')}
                className={`flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  currentView === 'CUSTOMER'
                    ? 'bg-orange-50 text-orange-600 font-bold border border-orange-200/60 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Order Food</span>
              </button>

              <button
                onClick={() => onNavigate('RESTAURANT')}
                className={`flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs font-semibold relative transition-all duration-150 ${
                  currentView === 'RESTAURANT'
                    ? 'bg-orange-50 text-orange-600 font-bold border border-orange-200/60 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <UtensilsCrossed className="w-4 h-4" />
                <span>Restaurant</span>
                {inboundOrders.length > 0 && (
                  <span className="animate-pulse bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    {inboundOrders.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => onNavigate('DELIVERY')}
                className={`flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  currentView === 'DELIVERY'
                    ? 'bg-sky-50 text-sky-600 font-bold border border-sky-200/60 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <Bike className="w-4 h-4 text-sky-500" />
                <span>Courier</span>
              </button>

              <button
                onClick={() => onNavigate('ADMIN')}
                className={`flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  currentView === 'ADMIN'
                    ? 'bg-purple-50 text-purple-700 font-bold border border-purple-200/60 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-purple-600" />
                <span>Admin BI</span>
              </button>

              <button
                onClick={() => onNavigate('ARCHITECTURE')}
                className={`flex items-center gap-2 h-10 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                  currentView === 'ARCHITECTURE'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
                }`}
              >
                <Server className="w-4 h-4 text-emerald-500" />
                <span>SOA Hub</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </button>
            </nav>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            
            {/* Surge Pricing Toggle */}
            <button
              onClick={toggleSurge}
              title={surgeActive ? "Disable Surge Pricing Simulation" : "Simulate Peak Dining Surge Traffic"}
              className={`hidden sm:flex items-center gap-2 h-10 px-3 rounded-xl text-xs font-semibold border transition-all duration-150 ${
                surgeActive
                  ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white border-transparent shadow-xs shadow-orange-500/30'
                  : 'bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <Flame className={`w-3.5 h-3.5 ${surgeActive ? 'fill-yellow-200 text-yellow-200 animate-bounce' : 'text-slate-400'}`} />
              <span className="hidden md:inline">Surge</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${surgeActive ? 'bg-black/20 text-yellow-100' : 'bg-slate-200 text-slate-700'}`}>
                {surgeActive ? '1.35x' : 'OFF'}
              </span>
            </button>

            {/* AI Food Concierge Trigger */}
            {onOpenAI && (
              <button
                onClick={onOpenAI}
                className="flex items-center gap-2 h-10 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white px-3.5 rounded-xl text-xs font-bold transition shadow-sm shadow-purple-600/25 group cursor-pointer"
                title="Ask Chef QuickBite AI for personalized food recommendations"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300 group-hover:rotate-12 transition-transform duration-300" />
                <span className="hidden sm:inline">Ask AI</span>
                <span className="text-[9px] bg-white/25 text-white px-1.5 py-0.5 rounded font-bold">AI</span>
              </button>
            )}

            {/* Real-Time WebSocket Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative h-10 w-10 flex items-center justify-center rounded-xl border border-slate-200/90 hover:bg-slate-100/80 text-slate-700 transition"
              title="Real-Time WebSocket Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 h-10 bg-orange-600 hover:bg-orange-700 text-white px-3.5 rounded-xl text-xs font-bold transition shadow-md shadow-orange-600/20 relative"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden md:inline">Cart</span>
              {itemCount > 0 && (
                <span className="bg-white text-orange-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                  {itemCount}
                </span>
              )}
              {itemCount > 0 && (
                <span className="hidden lg:inline border-l border-orange-500/60 pl-2">
                  ${subtotal.toFixed(2)}
                </span>
              )}
            </button>

            {/* User Profile & Auth Trigger */}
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2.5 h-10 px-2.5 rounded-xl border border-slate-200/90 hover:bg-slate-50 transition"
              title="Click to switch user role or inspect JWT token"
            >
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {user ? user.name.charAt(0) : <UserIcon className="w-4 h-4" />}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {user ? user.name.split(' ')[0] : 'Sign In'}
                </div>
                <div className="text-[10px] text-slate-500 uppercase font-semibold flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5 text-orange-500" />
                  {user?.role === 'RESTAURANT_OPERATOR' ? 'Partner' :
                   user?.role === 'ADMIN' ? 'Admin' :
                   user?.role === 'DELIVERY_PARTNER' ? 'Courier' : 'Customer'}
                </div>
              </div>
            </button>
          </div>

        </div>

        {/* Mobile & Tablet Navigation bar */}
        <div className="xl:hidden flex items-center justify-around py-2.5 border-t border-slate-100/90 text-xs font-semibold overflow-x-auto scrollbar-none gap-1">
          <button
            onClick={() => onNavigate('CUSTOMER')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl shrink-0 transition ${
              currentView === 'CUSTOMER' ? 'text-orange-600 bg-orange-50 font-bold border border-orange-200/50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Order</span>
          </button>

          <button
            onClick={() => onNavigate('RESTAURANT')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl shrink-0 relative transition ${
              currentView === 'RESTAURANT' ? 'text-orange-600 bg-orange-50 font-bold border border-orange-200/50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Kitchen</span>
            {inboundOrders.length > 0 && (
              <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                {inboundOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => onNavigate('DELIVERY')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl shrink-0 transition ${
              currentView === 'DELIVERY' ? 'text-sky-600 bg-sky-50 font-bold border border-sky-200/50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bike className="w-4 h-4 text-sky-500" />
            <span>Courier</span>
          </button>

          <button
            onClick={() => onNavigate('ADMIN')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl shrink-0 transition ${
              currentView === 'ADMIN' ? 'text-purple-600 bg-purple-50 font-bold border border-purple-200/50' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-purple-600" />
            <span>Admin</span>
          </button>

          <button
            onClick={() => onNavigate('ARCHITECTURE')}
            className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl shrink-0 transition ${
              currentView === 'ARCHITECTURE' ? 'text-slate-900 bg-slate-100 font-bold border border-slate-200/80' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Server className="w-4 h-4 text-emerald-500" />
            <span>SOA Hub</span>
          </button>
        </div>

      </div>
    </header>
  );
};
