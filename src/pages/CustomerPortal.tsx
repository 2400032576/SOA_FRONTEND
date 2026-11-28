import React, { useState, useEffect, useCallback } from 'react';
import { Restaurant, MenuItem } from '../types';
import { ApiService } from '../services/api';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import { useSystem } from '../context/SystemContext';
import { 
  Search, 
  MapPin, 
  Star, 
  Clock, 
  Plus, 
  Zap, 
  X, 
  Utensils, 
  History, 
  ChevronRight,
  Flame,
  Heart,
  Sparkles,
  SlidersHorizontal,
  Leaf
} from 'lucide-react';
import { DishCustomizationModal } from '../components/customer/DishCustomizationModal';

interface CustomerPortalProps {
  onOpenAI?: () => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ onOpenAI }) => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<string>('ALL');
  const [selectedLocation, setSelectedLocation] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedDietary, setSelectedDietary] = useState<string>('ALL');
  const [showFavsOnly, setShowFavsOnly] = useState<boolean>(false);
  const [customizingItem, setCustomizingItem] = useState<{ item: MenuItem; restaurant: Restaurant } | null>(null);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('quickbite_favs_v1');
      return saved ? JSON.parse(saved) : ['rest-001', 'rest-002'];
    } catch {
      return ['rest-001', 'rest-002'];
    }
  });

  const toggleFavorite = (restId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = prev.includes(restId) ? prev.filter(id => id !== restId) : [...prev, restId];
      localStorage.setItem('quickbite_favs_v1', JSON.stringify(next));
      return next;
    });
  };

  const { addItem, items: cartItems } = useCart();
  const { orders, setActiveTrackingOrder } = useOrder();
  const { surgeActive } = useSystem();

  const loadRestaurants = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await ApiService.getRestaurants();
      setRestaurants(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants, surgeActive]);

  const openRestaurantMenu = async (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setSelectedCategory('ALL');
    try {
      const items = await ApiService.getMenuItems(restaurant.restaurant_id);
      setMenuItems(items);
    } catch (err) {
      console.error(err);
    }
  };

  // Cuisine categories
  const cuisines = [
    'ALL',
    'Burgers',
    'Italian',
    'Japanese',
    'Indian',
    'Organic',
    'Mexican'
  ];

  // Locations
  const locations = [
    'ALL',
    'Downtown Plaza',
    'Little Italy',
    'Eastside Tech Park',
    'Royal Heritage',
    'Uptown',
    'Sunset Boulevard'
  ];

  const filteredRestaurants = restaurants.filter(r => {
    const matchesSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCuisine =
      selectedCuisine === 'ALL' || r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase());

    const matchesLocation =
      selectedLocation === 'ALL' || r.location.toLowerCase().includes(selectedLocation.toLowerCase());

    const matchesFav = !showFavsOnly || favorites.includes(r.restaurant_id);

    return matchesSearch && matchesCuisine && matchesLocation && matchesFav;
  });

  // Filter menu items by category and dietary
  const menuCategories = ['ALL', ...Array.from(new Set(menuItems.map(m => m.category)))];
  const filteredMenuItems = menuItems.filter(item => {
    const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesDiet = selectedDietary === 'ALL' || (item.dietary && item.dietary.includes(selectedDietary as any));
    return matchesCat && matchesDiet;
  });

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950 text-white py-12 px-4 sm:px-6 lg:px-8 overflow-hidden shadow-md">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-semibold mb-3 border border-orange-500/30">
                <Flame className="w-3.5 h-3.5 fill-orange-400" />
                QuickBite Enterprise Delivery Network
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                Peak Hunger, <span className="text-orange-500">Zero Delays.</span>
              </h1>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-xl">
                Order from premier local kitchens orchestrated through Spring Cloud microservices, resilient during lunch & dinner surges.
              </p>
            </div>

            {/* Quick Actions & Order History Button */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowHistory(true)}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2.5 rounded-xl text-xs font-semibold backdrop-blur-sm border border-white/10 transition shadow-xs"
              >
                <History className="w-4 h-4 text-orange-400" />
                <span>My Orders ({orders.length})</span>
              </button>
            </div>
          </div>

          {/* Search & Location Bar */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-2 rounded-2xl shadow-xl border border-slate-200/50 text-slate-800">
            {/* Location selector */}
            <div className="sm:col-span-4 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
              <MapPin className="w-4 h-4 text-orange-600 shrink-0" />
              <select
                value={selectedLocation}
                onChange={e => setSelectedLocation(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Metro Zones</option>
                {locations.filter(l => l !== 'ALL').map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>

            {/* Search Input */}
            <div className="sm:col-span-8 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search restaurants, artisanal burgers, wood-fired pizza, ramen..."
                className="w-full bg-transparent text-xs focus:outline-none placeholder-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Chef QuickBite AI Concierge Banner */}
          {onOpenAI && (
            <div 
              onClick={onOpenAI}
              className="mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-violet-950/80 via-purple-900/80 to-indigo-950/80 border border-purple-500/40 backdrop-blur-md text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer hover:border-purple-400 transition group shadow-lg shadow-purple-950/30"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-md shadow-purple-500/30 group-hover:scale-105 transition-transform shrink-0">
                  <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs sm:text-sm text-white">Ask Chef QuickBite AI</span>
                    <span className="text-[10px] bg-purple-500/30 text-purple-200 border border-purple-400/40 font-mono font-bold px-1.5 py-0.2 rounded">
                      SMART CONCIERGE
                    </span>
                  </div>
                  <p className="text-[11px] text-purple-200/80 mt-0.5">
                    Personalized dish pairings, fitness-tailored meals & discounted feast combos.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-xs font-bold text-purple-200 group-hover:text-white shrink-0 sm:ml-auto">
                <span>Explore Recommendations</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          )}

          {/* Cuisine & Dietary Filter Pills */}
          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <button
                type="button"
                onClick={() => setShowFavsOnly(f => !f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                  showFavsOnly
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${showFavsOnly ? 'fill-white' : 'fill-rose-400 text-rose-400'}`} />
                <span>Favorites ({favorites.length})</span>
              </button>

              <div className="h-4 w-px bg-white/20 shrink-0" />

              {cuisines.map(cuisine => (
                <button
                  key={cuisine}
                  onClick={() => setSelectedCuisine(cuisine)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                    selectedCuisine === cuisine
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {cuisine === 'ALL' ? '🍽️ All Cuisines' : cuisine}
                </button>
              ))}
            </div>

            {/* Dietary Quick Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] text-slate-400 font-medium shrink-0 mr-1 flex items-center gap-1">
                <Leaf className="w-3 h-3 text-emerald-400" /> Diet:
              </span>
              {[
                { id: 'ALL', label: 'All Dishes' },
                { id: 'VEG', label: '🥗 Vegetarian' },
                { id: 'VEGAN', label: '🌱 Vegan' },
                { id: 'GLUTEN_FREE', label: '🌾 Gluten-Free' },
                { id: 'HALAL', label: '🍖 Halal' },
                { id: 'SPICY', label: '🌶️ Spicy' },
              ].map(diet => (
                <button
                  key={diet.id}
                  onClick={() => setSelectedDietary(diet.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition ${
                    selectedDietary === diet.id
                      ? 'bg-emerald-500 text-white font-bold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {diet.label}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Available Restaurants
            </h2>
            <p className="text-xs text-slate-500">
              Showing {filteredRestaurants.length} localized partners ready for fulfillment
            </p>
          </div>

          {surgeActive && (
            <div className="flex items-center gap-1.5 bg-amber-50 text-amber-800 text-xs font-semibold px-3 py-1.5 rounded-xl border border-amber-200">
              <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>Surge Pricing Active (+35%)</span>
            </div>
          )}
        </div>

        {/* Restaurant Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Utensils className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No restaurants match your filters</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your search query or selected cuisine.</p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCuisine('ALL'); setSelectedLocation('ALL'); }}
              className="mt-4 px-4 py-2 bg-orange-600 text-white text-xs font-semibold rounded-xl hover:bg-orange-700 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map(restaurant => (
              <div
                key={restaurant.restaurant_id}
                onClick={() => openRestaurantMenu(restaurant)}
                className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-orange-500/50 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col"
              >
                {/* Image & Badges */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={restaurant.image_url}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

                  {/* Favorite Heart Button */}
                  <button
                    onClick={(e) => toggleFavorite(restaurant.restaurant_id, e)}
                    className="absolute top-3 left-3 p-2 rounded-full bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white transition z-10"
                    title={favorites.includes(restaurant.restaurant_id) ? 'Remove Favorite' : 'Save to Favorites'}
                  >
                    <Heart className={`w-4 h-4 transition ${favorites.includes(restaurant.restaurant_id) ? 'fill-rose-500 text-rose-500' : 'text-white'}`} />
                  </button>

                  {/* Rating Badge */}
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2 py-1 rounded-lg text-xs font-bold text-slate-800 flex items-center gap-1 shadow-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{restaurant.rating}</span>
                    <span className="text-[10px] text-slate-400 font-normal">({restaurant.reviews_count})</span>
                  </div>

                  {/* Surge Badge */}
                  {surgeActive && (
                    <div className="absolute top-12 left-3 bg-rose-600/95 text-white px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 shadow-sm uppercase tracking-wider">
                      <Zap className="w-3 h-3 fill-yellow-200 text-yellow-200" />
                      Peak Surge
                    </div>
                  )}

                  {/* Delivery time on image */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-white font-medium bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5 text-orange-400" />
                    <span>{restaurant.delivery_time}</span>
                  </div>
                </div>

                {/* Info Content */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition text-base line-clamp-1">
                        {restaurant.name}
                      </h3>
                      <span className="text-xs font-bold text-slate-400">{restaurant.price_tier}</span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">
                      {restaurant.cuisine}
                    </p>

                    <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{restaurant.location}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">
                      Delivery: <strong className="text-slate-800">${restaurant.delivery_fee.toFixed(2)}</strong>
                    </span>
                    <span className="text-orange-600 font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View Menu <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Restaurant Menu Modal */}
      {selectedRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            
            {/* Modal Banner */}
            <div className="relative h-48 sm:h-56 w-full bg-slate-900 shrink-0">
              <img
                src={selectedRestaurant.banner_url || selectedRestaurant.image_url}
                alt={selectedRestaurant.name}
                className="w-full h-full object-cover opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>

              <button
                onClick={() => setSelectedRestaurant(null)}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition backdrop-blur-sm"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {selectedRestaurant.cuisine}
                  </span>
                  <div className="flex items-center gap-1 text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{selectedRestaurant.rating}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                    <Clock className="w-3 h-3 text-orange-300" />
                    <span>{selectedRestaurant.delivery_time}</span>
                  </div>
                </div>
                <h2 className="text-xl sm:text-2xl font-black">{selectedRestaurant.name}</h2>
                <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-400" /> {selectedRestaurant.location}
                </p>
              </div>
            </div>

            {/* Category Filter Tabs inside Menu */}
            <div className="flex items-center gap-2 p-4 border-b border-slate-200 bg-slate-50 overflow-x-auto shrink-0 scrollbar-none">
              {menuCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Menu Items Grid */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMenuItems.map(item => {
                  const inCartQty =
                    cartItems.find(c => c.item.item_id === item.item_id)?.quantity || 0;

                  return (
                    <div
                      key={item.item_id}
                      className={`p-4 rounded-2xl border transition flex gap-4 ${
                        !item.isAvailable
                          ? 'border-slate-200 bg-slate-50/60 opacity-60'
                          : 'border-slate-200/90 hover:border-orange-300 bg-white hover:shadow-md'
                      }`}
                    >
                      {/* Dish Photo */}
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                        {!item.isAvailable && (
                          <div className="absolute inset-0 bg-slate-900/70 flex items-center justify-center p-1">
                            <span className="text-[10px] font-extrabold text-white text-center uppercase tracking-tight">
                              Sold Out
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Dish Details */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <h4 className="text-sm font-bold text-slate-900 leading-tight">
                              {item.name}
                            </h4>
                            <div className="flex items-center gap-1 shrink-0">
                              {item.badge && (
                                <span className="text-[9px] bg-orange-100 text-orange-800 font-extrabold px-1.5 py-0.5 rounded">
                                  {item.badge}
                                </span>
                              )}
                              {item.isPopular && !item.badge && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">
                                  Popular
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>

                          {/* Dietary Badges & Calories */}
                          <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            {item.dietary?.map(tag => (
                              <span
                                key={tag}
                                className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                                  tag === 'VEG'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : tag === 'VEGAN'
                                    ? 'bg-teal-50 text-teal-700 border border-teal-200'
                                    : tag === 'SPICY'
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : tag === 'HALAL'
                                    ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}
                              >
                                {tag === 'SPICY' ? '🌶️ Spicy' : tag.replace('_', ' ')}
                              </span>
                            ))}
                            {item.calories && (
                              <span className="text-[9px] text-slate-400 font-medium">
                                {item.calories} kcal
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-extrabold text-slate-900">
                              ${item.price.toFixed(2)}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              Prep: ~{item.prepTimeMinutes}m
                            </span>
                          </div>

                          {item.isAvailable ? (
                            <div className="flex items-center gap-1.5">
                              {/* Customization Button */}
                              <button
                                type="button"
                                onClick={() => setCustomizingItem({ item, restaurant: selectedRestaurant })}
                                className="flex items-center gap-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/90 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition"
                                title="Customize portion, spice level, toppings & instructions"
                              >
                                <SlidersHorizontal className="w-3 h-3 text-amber-600" />
                                <span>Customize</span>
                              </button>

                              <button
                                onClick={() => addItem(item, selectedRestaurant)}
                                className="flex items-center gap-1 bg-orange-600 hover:bg-orange-700 active:scale-95 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{inCartQty > 0 ? `+${inCartQty}` : 'Add'}</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                              Unavailable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Customization Modal */}
            {customizingItem && (
              <DishCustomizationModal
                item={customizingItem.item}
                restaurant={customizingItem.restaurant}
                isOpen={!!customizingItem}
                onClose={() => setCustomizingItem(null)}
              />
            )}

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
              <span className="text-xs text-slate-500 font-medium">
                Menu synchronized with QuickBite Restaurant Service
              </span>
              <button
                onClick={() => setSelectedRestaurant(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-xl transition"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Past Orders History Drawer / Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <History className="w-5 h-5 text-orange-400" />
                <h3 className="text-base font-bold">Your Order History</h3>
              </div>
              <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[70vh] overflow-y-auto space-y-3">
              {orders.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  No orders placed yet. Add dishes and place your first order!
                </div>
              ) : (
                orders.map(order => (
                  <div
                    key={order.order_id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                        {order.order_id}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        order.status === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : order.status === 'REJECTED'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-700 animate-pulse'
                      }`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-800">{order.restaurant_name}</div>
                    <div className="text-[11px] text-slate-500">
                      {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-900">
                        Total: ${order.total_amount.toFixed(2)}
                      </span>
                      <button
                        onClick={() => {
                          setActiveTrackingOrder(order);
                          setShowHistory(false);
                        }}
                        className="text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1"
                      >
                        Track Status <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
