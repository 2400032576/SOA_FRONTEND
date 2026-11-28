import React, { useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { NotificationCategory, AppView } from '../../types';
import { 
  Bell, 
  X, 
  CheckCheck, 
  Trash2, 
  Radio, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ArrowRight,
  ShoppingBag,
  ChefHat,
  Bike,
  Activity,
  Server,
  AlertCircle
} from 'lucide-react';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (view: AppView) => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  isOpen, 
  onClose,
  onNavigate 
}) => {
  const { 
    notifications, 
    unreadNotificationsCount, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    clearNotifications,
    triggerSimulatedNotification,
    wsConnectionState,
    wsLatencyMs,
    toggleWebSocketConnection,
    isAudioChimeEnabled,
    toggleAudioChime
  } = useSystem();

  const [activeCategory, setActiveCategory] = useState<NotificationCategory | 'ALL'>('ALL');

  if (!isOpen) return null;

  const filtered = activeCategory === 'ALL'
    ? notifications
    : notifications.filter(n => n.category === activeCategory);

  const getCategoryIcon = (category: NotificationCategory) => {
    switch (category) {
      case 'ORDER':
        return <ShoppingBag className="w-4 h-4 text-orange-500" />;
      case 'KITCHEN':
        return <ChefHat className="w-4 h-4 text-amber-500" />;
      case 'DELIVERY':
        return <Bike className="w-4 h-4 text-sky-500" />;
      case 'SOA':
        return <Activity className="w-4 h-4 text-emerald-500" />;
      case 'SYSTEM':
      default:
        return <Server className="w-4 h-4 text-purple-500" />;
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return 'Just now';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-3 sm:p-6 pointer-events-none">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs pointer-events-auto transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] pointer-events-auto z-10 animate-in slide-in-from-top-4 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-orange-600 rounded-xl">
              <Bell className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold">Real-Time Notification Center</h3>
                {unreadNotificationsCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                    {unreadNotificationsCount}
                  </span>
                )}
              </div>
              
              {/* WebSocket Status Indicator */}
              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                <span className="flex items-center gap-1 font-mono">
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    wsConnectionState === 'CONNECTED' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                  }`} />
                  {wsConnectionState === 'CONNECTED' ? `WS Connected (${wsLatencyMs}ms)` : 'WS Disconnected'}
                </span>
                <span>•</span>
                <button
                  onClick={toggleWebSocketConnection}
                  className="text-orange-400 hover:underline cursor-pointer"
                >
                  {wsConnectionState === 'CONNECTED' ? 'Simulate Disconnect' : 'Reconnect'}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleAudioChime}
              className={`p-1.5 rounded-lg transition ${
                isAudioChimeEnabled ? 'text-emerald-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800'
              }`}
              title={isAudioChimeEnabled ? 'Audio alerts active' : 'Audio alerts muted'}
            >
              {isAudioChimeEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1 overflow-x-auto text-[11px] scrollbar-none">
          {(['ALL', 'ORDER', 'KITCHEN', 'DELIVERY', 'SOA', 'SYSTEM'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Action toolbar & Simulation buttons */}
        <div className="px-4 py-2 bg-slate-100/70 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-500 font-medium">Test Push:</span>
            <button
              onClick={() => triggerSimulatedNotification('ORDER')}
              className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-bold text-orange-600 hover:bg-orange-50 transition"
              title="Simulate incoming order event"
            >
              +Order
            </button>
            <button
              onClick={() => triggerSimulatedNotification('DELIVERY')}
              className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-bold text-sky-600 hover:bg-sky-50 transition"
              title="Simulate courier arrival event"
            >
              +Courier
            </button>
            <button
              onClick={() => triggerSimulatedNotification('SOA')}
              className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-bold text-emerald-600 hover:bg-emerald-50 transition"
              title="Simulate Resilience4j circuit trip"
            >
              +Circuit
            </button>
          </div>

          <div className="flex items-center gap-2">
            {unreadNotificationsCount > 0 && (
              <button
                onClick={markAllNotificationsAsRead}
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition"
              >
                <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Mark Read</span>
              </button>
            )}
            {notifications.length > 0 && (
              <button
                onClick={clearNotifications}
                className="p-1 text-slate-400 hover:text-rose-600 transition"
                title="Clear all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300 stroke-1" />
              <p className="text-xs font-medium">No {activeCategory !== 'ALL' ? activeCategory : ''} notifications right now</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Real-time WebSocket events will appear here.</p>
            </div>
          ) : (
            filtered.map(notif => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-3 rounded-xl transition border text-xs cursor-pointer ${
                  !notif.read
                    ? 'bg-orange-50/40 border-orange-200/70 hover:bg-orange-50/80'
                    : 'bg-white border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div className="p-2 bg-slate-100 rounded-lg shrink-0 mt-0.5">
                    {getCategoryIcon(notif.category)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-slate-900 truncate">
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                        {formatTime(notif.timestamp)}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                      {notif.message}
                    </p>

                    {notif.actionLink && onNavigate && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationAsRead(notif.id);
                          onNavigate(notif.actionLink!.view);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-600 hover:text-orange-700 mt-2 transition group"
                      >
                        <span>{notif.actionLink.label}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>

                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-orange-600 shrink-0 mt-1" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-50 border-t border-slate-200 text-center text-[10px] text-slate-400">
          Listening to Spring Cloud Gateway & Kafka Domain Event streams via WebSocket
        </div>
      </div>
    </div>
  );
};
