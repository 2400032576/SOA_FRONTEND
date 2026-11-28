import React, { useState, useEffect, useCallback } from 'react';
import { Restaurant, MenuItem, OrderStatus, Order } from '../types';
import { ApiService } from '../services/api';
import { useOrder } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { KitchenDisplaySystem } from '../components/restaurant/KitchenDisplaySystem';
import { 
  UtensilsCrossed, 
  Bell, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Edit3, 
  Trash2, 
  DollarSign, 
  TrendingUp, 
  Zap, 
  ChefHat, 
  Bike, 
  ToggleLeft, 
  ToggleRight,
  Store,
  AlertCircle,
  Printer,
  Volume2,
  VolumeX,
  QrCode,
  X
} from 'lucide-react';

export const RestaurantPortal: React.FC = () => {
  const { user } = useAuth();
  const { orders, acceptOrder, rejectOrder, updateStatus, isProcessing } = useOrder();
  const { surgeActive, addToast } = useSystem();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestId, setSelectedRestId] = useState<string>(() => user?.restaurant_id || 'rest-002');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeTab, setActiveTab] = useState<'INBOUND' | 'ACTIVE_ORDERS' | 'MENU_MANAGER'>('INBOUND');

  // Rejection & Print ticket modal
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('Kitchen at peak capacity during dining surge');
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  const [audioAlertEnabled, setAudioAlertEnabled] = useState<boolean>(true);
  const [isKdsOpen, setIsKdsOpen] = useState<boolean>(false);

  // Menu item modal
  const [isItemModalOpen, setIsItemModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('Mains');
  const [itemPrice, setItemPrice] = useState('14.99');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrep, setItemPrep] = useState('15');
  const [itemImage, setItemImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80');
  const [selectedDietary, setSelectedDietary] = useState<string[]>([]);

  const loadRestaurants = useCallback(async () => {
    const list = await ApiService.getRestaurants();
    setRestaurants(list);
  }, []);

  const loadMenu = useCallback(async () => {
    const items = await ApiService.getMenuItems(selectedRestId);
    setMenuItems(items);
  }, [selectedRestId]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  useEffect(() => {
    if (user?.restaurant_id && user.restaurant_id !== selectedRestId) {
      setSelectedRestId(user.restaurant_id);
    }
  }, [user, selectedRestId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  // Filter orders for current restaurant
  const restaurantOrders = orders.filter(o => o.restaurant_id === selectedRestId);
  const inboundPendingOrders = restaurantOrders.filter(o => o.status === 'PLACED');
  const activeWorkingOrders = restaurantOrders.filter(
    o => ['ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(o.status)
  );

  // Stats calculation
  const totalRevenue = restaurantOrders
    .filter(o => o.status !== 'REJECTED')
    .reduce((sum, o) => sum + o.subtotal, 0);

  const acceptanceRate = restaurantOrders.length > 0
    ? Math.round(
        ((restaurantOrders.length - restaurantOrders.filter(o => o.status === 'REJECTED').length) /
          restaurantOrders.length) *
          100
      )
    : 100;

  // Toggle item availability
  const handleToggleAvailability = async (item: MenuItem) => {
    const newStatus = !item.isAvailable;
    await ApiService.updateMenuItemAvailability(item.item_id, newStatus);
    setMenuItems(prev =>
      prev.map(i => (i.item_id === item.item_id ? { ...i, isAvailable: newStatus } : i))
    );
    addToast({
      type: newStatus ? 'success' : 'warning',
      title: newStatus ? 'Item Marked In Stock' : 'Item Marked Sold Out',
      message: `"${item.name}" availability updated. Customer menus synchronized.`,
    });
  };

  // Open add/edit item modal
  const openAddItemModal = () => {
    setEditingItem(null);
    setItemName('');
    setItemCategory('Mains');
    setItemPrice('14.99');
    setItemDesc('');
    setItemPrep('15');
    setItemImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80');
    setIsItemModalOpen(true);
  };

  const openEditItemModal = (item: MenuItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemCategory(item.category);
    setItemPrice(item.price.toString());
    setItemDesc(item.description);
    setItemPrep(item.prepTimeMinutes.toString());
    setItemImage(item.imageUrl);
    setIsItemModalOpen(true);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const itemToSave: MenuItem = {
      item_id: editingItem ? editingItem.item_id : `menu-${Date.now().toString(36)}`,
      restaurant_id: selectedRestId,
      name: itemName,
      category: itemCategory,
      price: parseFloat(itemPrice) || 9.99,
      description: itemDesc,
      prepTimeMinutes: parseInt(itemPrep) || 12,
      imageUrl: itemImage,
      isAvailable: editingItem ? editingItem.isAvailable : true,
    };

    await ApiService.saveMenuItem(itemToSave);
    await loadMenu();
    setIsItemModalOpen(false);
    addToast({
      type: 'success',
      title: editingItem ? 'Dish Updated' : 'New Dish Added',
      message: `"${itemName}" is now active in your restaurant catalog.`,
    });
  };

  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm('Are you sure you want to delete this menu dish?')) {
      await ApiService.deleteMenuItem(itemId);
      await loadMenu();
      addToast({
        type: 'info',
        title: 'Dish Deleted',
        message: 'Item removed from restaurant catalog.',
      });
    }
  };

  const handleConfirmReject = async () => {
    if (!rejectingOrderId) return;
    await rejectOrder(rejectingOrderId, rejectionReason);
    setRejectingOrderId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-24">
      
      {/* Operator Top Banner */}
      <div className="bg-slate-900 text-white border-b border-slate-800 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center text-white font-black shadow-lg shadow-orange-600/30">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">Restaurant Operations Center</h1>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full uppercase">
                  Service Node :8082
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Manage live kitchen queues, menu availability, and order approvals
              </p>
            </div>
          </div>

          {/* Restaurant Switcher & Status */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsKdsOpen(true)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 px-3.5 py-1.5 rounded-xl text-xs font-black shadow-lg shadow-amber-500/20 transition active:scale-95"
              title="Launch High-Visibility Fullscreen Kitchen Display System"
            >
              <ChefHat className="w-4 h-4 stroke-[2.5]" />
              <span>Launch KDS Live Rail</span>
            </button>

            <button
              onClick={() => {
                const next = !audioAlertEnabled;
                setAudioAlertEnabled(next);
                addToast({
                  type: 'info',
                  title: next ? 'Kitchen Chime Enabled' : 'Kitchen Chime Muted',
                  message: next ? 'Inbound orders trigger live kitchen alerts.' : 'Kitchen sound muted.',
                });
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 rounded-xl text-xs text-slate-300 transition"
              title="Toggle kitchen order arrival chime"
            >
              {audioAlertEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
              <span>{audioAlertEnabled ? 'Chime ON' : 'Muted'}</span>
            </button>

            <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
              <span className="text-slate-400">Managing:</span>
              <select
                value={selectedRestId}
                onChange={e => setSelectedRestId(e.target.value)}
                className="bg-transparent font-bold text-white focus:outline-none cursor-pointer"
              >
                {restaurants.map(r => (
                  <option key={r.restaurant_id} value={r.restaurant_id} className="bg-slate-800 text-white">
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {surgeActive && (
              <div className="flex items-center gap-1.5 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-bold px-3 py-1.5 rounded-xl animate-pulse">
                <Zap className="w-3.5 h-3.5 fill-rose-400" />
                <span>Peak Surge Active</span>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Inbound Pending</div>
              <div className="text-xl font-black text-slate-900">{inboundPendingOrders.length}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Kitchen In Prep</div>
              <div className="text-xl font-black text-slate-900">{activeWorkingOrders.length}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Total Food Sales</div>
              <div className="text-xl font-black text-slate-900">${totalRevenue.toFixed(2)}</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-medium">Order Acceptance</div>
              <div className="text-xl font-black text-slate-900">{acceptanceRate}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex border-b border-slate-200 bg-white rounded-t-2xl px-6 pt-3 shadow-xs">
          <button
            onClick={() => setActiveTab('INBOUND')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'INBOUND'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Inbound Orders</span>
            {inboundPendingOrders.length > 0 && (
              <span className="bg-rose-600 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full animate-bounce">
                {inboundPendingOrders.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('ACTIVE_ORDERS')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'ACTIVE_ORDERS'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>Active Pipeline ({activeWorkingOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('MENU_MANAGER')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition ${
              activeTab === 'MENU_MANAGER'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Catalog & Pricing ({menuItems.length})</span>
          </button>

          <button
            onClick={() => setIsKdsOpen(true)}
            className="pb-3 px-4 text-xs sm:text-sm font-bold border-b-2 border-transparent text-amber-600 hover:text-amber-700 flex items-center gap-2 transition ml-auto"
          >
            <ChefHat className="w-4 h-4" />
            <span>KDS Fullscreen Rail</span>
          </button>
        </div>

        {/* Tab 1: Inbound Orders (Accept / Reject) */}
        {activeTab === 'INBOUND' && (
          <div className="bg-white rounded-b-2xl border-x border-b border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Inbound Orders Requiring Decision</h3>
                <p className="text-xs text-slate-500">
                  Orders submitted via API Gateway awaiting restaurant acceptance or rejection.
                </p>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                Auto-syncing every 3 seconds
              </span>
            </div>

            {inboundPendingOrders.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-2xl">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">All Inbound Orders Handled</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Your kitchen queue is up to date. Place an order from the Customer Portal to observe instant inbound arrival!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inboundPendingOrders.map(order => (
                  <div
                    key={order.order_id}
                    className="p-5 rounded-2xl border-2 border-orange-200 bg-orange-50/30 hover:bg-orange-50/50 transition flex flex-col md:flex-row md:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="bg-orange-600 text-white font-mono text-xs font-bold px-2.5 py-1 rounded-lg">
                          {order.order_id}
                        </span>
                        <span className="text-xs font-bold text-slate-900">{order.user_name}</span>
                        <span className="text-[11px] text-slate-500">
                          {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Items list */}
                      <div className="bg-white p-3 rounded-xl border border-orange-100 text-xs space-y-1">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between font-medium">
                            <span className="text-slate-800">
                              <strong className="text-orange-600">{it.quantity}x</strong> {it.name}
                            </span>
                            <span className="text-slate-600 font-mono">
                              ${(it.price * it.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600">
                        <span>Total: <strong className="text-slate-900">${order.total_amount.toFixed(2)}</strong></span>
                        <span>•</span>
                        <span className="truncate max-w-xs">{order.delivery_address}</span>
                      </div>
                    </div>

                    {/* Operator Decision Action Buttons */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setPrintingOrder(order)}
                        className="p-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs transition"
                        title="Print Kitchen Ticket"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setRejectingOrderId(order.order_id)}
                        disabled={isProcessing}
                        className="px-3.5 py-2.5 bg-white border border-rose-300 hover:bg-rose-50 text-rose-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-xs"
                      >
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>Reject</span>
                      </button>

                      <button
                        onClick={() => acceptOrder(order.order_id)}
                        disabled={isProcessing}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-md shadow-emerald-600/20 active:scale-95"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Accept & Start</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Active Working Orders Pipeline */}
        {activeTab === 'ACTIVE_ORDERS' && (
          <div className="bg-white rounded-b-2xl border-x border-b border-slate-200 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Active Kitchen & Delivery Pipeline</h3>
              <p className="text-xs text-slate-500">
                Advance accepted orders through preparation, pickup, and dispatch stages.
              </p>
            </div>

            {activeWorkingOrders.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-2xl">
                <ChefHat className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">No Orders in Prep</h4>
                <p className="text-xs text-slate-500 mt-1">Accept an inbound order to begin preparation.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeWorkingOrders.map(order => {
                  let nextAction = { label: 'Start Preparing', nextStatus: 'PREPARING' as OrderStatus, icon: ChefHat };
                  if (order.status === 'PREPARING') {
                    nextAction = { label: 'Ready for Rider Pickup', nextStatus: 'READY_FOR_PICKUP' as OrderStatus, icon: Bike };
                  } else if (order.status === 'READY_FOR_PICKUP') {
                    nextAction = { label: 'Handover to Courier (Out for Delivery)', nextStatus: 'OUT_FOR_DELIVERY' as OrderStatus, icon: Bike };
                  } else if (order.status === 'OUT_FOR_DELIVERY') {
                    nextAction = { label: 'Mark Delivered', nextStatus: 'DELIVERED' as OrderStatus, icon: CheckCircle2 };
                  }

                  const NextIcon = nextAction.icon;

                  return (
                    <div
                      key={order.order_id}
                      className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                            {order.order_id}
                          </span>
                          <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full uppercase">
                            {order.status.replace(/_/g, ' ')}
                          </span>
                        </div>

                        <div className="text-xs font-bold text-slate-800">
                          Customer: {order.user_name}
                        </div>

                        <div className="text-xs text-slate-600 bg-white p-2.5 rounded-xl border border-slate-100 space-y-1">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>{it.quantity}x {it.name}</span>
                              <span className="text-slate-400 font-mono">${(it.price * it.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setPrintingOrder(order)}
                          className="p-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl transition"
                          title="Print Kitchen Ticket"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(order.order_id, nextAction.nextStatus)}
                          disabled={isProcessing}
                          className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition"
                        >
                          <NextIcon className="w-4 h-4 text-orange-400" />
                          <span>{nextAction.label}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Menu & Stock Availability Manager */}
        {activeTab === 'MENU_MANAGER' && (
          <div className="bg-white rounded-b-2xl border-x border-b border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Menu Catalog & Real-Time Stock Availability
                </h3>
                <p className="text-xs text-slate-500">
                  Toggle items out-of-stock instantly during surge spikes to avoid order cancellations.
                </p>
              </div>

              <button
                onClick={openAddItemModal}
                className="flex items-center gap-1.5 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-orange-600/20 transition self-start"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Dish</span>
              </button>
            </div>

            {/* Menu items table / list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menuItems.map(item => (
                <div
                  key={item.item_id}
                  className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                    item.isAvailable
                      ? 'border-slate-200 bg-white'
                      : 'border-rose-200 bg-rose-50/30'
                  }`}
                >
                  <div className="flex gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                          {item.category}
                        </span>
                        <span className="text-xs font-black text-slate-900">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {/* Stock Availability Toggle & Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    {/* Instant Availability Toggle Button */}
                    <button
                      onClick={() => handleToggleAvailability(item)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                        item.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-rose-100 text-rose-700 border border-rose-300 hover:bg-rose-200'
                      }`}
                      title="Click to toggle availability in customer app"
                    >
                      {item.isAvailable ? (
                        <>
                          <ToggleRight className="w-4 h-4 text-emerald-600" />
                          <span>In Stock</span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="w-4 h-4 text-rose-600" />
                          <span>Sold Out</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditItemModal(item)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                        title="Edit dish details"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.item_id)}
                        className="p-1.5 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete dish"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Reject Order Modal with Reason Selection */}
      {rejectingOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="p-2 bg-rose-100 rounded-xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Reject Inbound Order</h3>
                <p className="text-xs text-slate-500">Order #{rejectingOrderId}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4">
              Select or provide a rejection reason. The system will dispatch an automated inter-service refund transaction to the Payment Service:
            </p>

            <div className="space-y-2 mb-4">
              {[
                'Kitchen at peak capacity during dining surge',
                'Key dish ingredients currently out of stock',
                'Kitchen closing for maintenance',
                'Delivery zone inaccessible due to weather'
              ].map(reason => (
                <label
                  key={reason}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                    rejectionReason === reason
                      ? 'border-rose-500 bg-rose-50 text-rose-900 font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="rejectReason"
                    checked={rejectionReason === reason}
                    onChange={() => setRejectionReason(reason)}
                    className="text-rose-600 focus:ring-rose-500"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setRejectingOrderId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={isProcessing}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-md shadow-rose-600/20"
              >
                Confirm Rejection & Dispatch Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Menu Item Modal */}
      {isItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-base font-bold text-slate-900 mb-4">
              {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
            </h3>

            <form onSubmit={handleSaveMenuItem} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={e => setItemName(e.target.value)}
                  placeholder="e.g. Artisanal Truffle Pasta"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={itemCategory}
                    onChange={e => setItemCategory(e.target.value)}
                    placeholder="e.g. Burgers, Pizzas, Mains"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Price ($ USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={itemPrice}
                    onChange={e => setItemPrice(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={itemDesc}
                  onChange={e => setItemDesc(e.target.value)}
                  placeholder="Ingredient details, culinary highlights..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Est. Prep Time (minutes)</label>
                  <input
                    type="number"
                    value={itemPrep}
                    onChange={e => setItemPrep(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Photo Image URL</label>
                  <input
                    type="text"
                    value={itemImage}
                    onChange={e => setItemImage(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Dietary Tags Checkboxes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Dietary Classifications</label>
                <div className="flex flex-wrap gap-2">
                  {['VEG', 'VEGAN', 'GLUTEN_FREE', 'HALAL', 'SPICY'].map(tag => {
                    const isChecked = selectedDietary.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setSelectedDietary(prev =>
                            isChecked ? prev.filter(t => t !== tag) : [...prev, tag]
                          );
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                          isChecked
                            ? 'bg-orange-600 text-white border-orange-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {tag === 'SPICY' ? '🌶️ Spicy' : tag.replace('_', ' ')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsItemModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl transition shadow-md shadow-orange-600/20"
                >
                  Save Dish to Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kitchen Ticket Thermal Print Modal */}
      {printingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 font-mono text-xs text-slate-900 animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setPrintingOrder(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Ticket Header */}
            <div className="text-center border-b-2 border-dashed border-slate-400 pb-3">
              <span className="text-xs font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                KITCHEN EXPEDITE TICKET
              </span>
              <h3 className="text-sm font-black uppercase tracking-wider mt-2">
                {printingOrder.restaurant_name}
              </h3>
              <p className="text-[11px] font-bold text-orange-600">
                TICKET #{printingOrder.order_id}
              </p>
              <p className="text-[10px] text-slate-500">
                {new Date(printingOrder.created_at).toLocaleString()}
              </p>
            </div>

            {/* Customer & Delivery Type */}
            <div className="py-2.5 border-b border-dashed border-slate-300 text-[11px] space-y-0.5">
              <div><strong>CUSTOMER:</strong> {printingOrder.user_name}</div>
              <div><strong>STATUS:</strong> {printingOrder.status}</div>
              <div className="truncate"><strong>ADDRESS:</strong> {printingOrder.delivery_address}</div>
            </div>

            {/* Cooking Instructions / Dishes */}
            <div className="py-3 border-b-2 border-dashed border-slate-400 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                ITEMS TO PREPARE:
              </div>
              {printingOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-start text-xs font-bold">
                  <span>[ ] {it.quantity}X {it.name.toUpperCase()}</span>
                  <span>${(it.price * it.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="py-2.5 border-b border-dashed border-slate-300 text-[11px] space-y-0.5">
              <div className="flex justify-between">
                <span>Items Subtotal:</span>
                <span>${printingOrder.subtotal.toFixed(2)}</span>
              </div>
              {printingOrder.surge_fee > 0 && (
                <div className="flex justify-between text-amber-700">
                  <span>Peak Surge Adjustment:</span>
                  <span>+${printingOrder.surge_fee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs font-black pt-1">
                <span>TOTAL PAID:</span>
                <span>${printingOrder.total_amount.toFixed(2)}</span>
              </div>
            </div>

            {/* Bottom Info */}
            <div className="text-center pt-3 space-y-2">
              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
                <QrCode className="w-6 h-6" />
                <span>Microservice Node :8082 Authenticated</span>
              </div>
              <button
                onClick={() => window.print()}
                className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Thermal Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kitchen Display System Fullscreen Rail Modal */}
      {isKdsOpen && (
        <KitchenDisplaySystem
          restaurantId={selectedRestId}
          restaurantName={restaurants.find(r => r.restaurant_id === selectedRestId)?.name || 'QuickBite Kitchen'}
          onClose={() => setIsKdsOpen(false)}
        />
      )}
    </div>
  );
};
