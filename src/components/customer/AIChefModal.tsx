import React, { useState } from 'react';
import { ApiService } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useSystem } from '../../context/SystemContext';
import { AIRecommendation, AIMealBundle, MenuItem, Restaurant } from '../../types';
import { INITIAL_RESTAURANTS } from '../../services/mockData';
import { 
  Sparkles, 
  X, 
  Search, 
  Flame, 
  Clock, 
  Star, 
  ShoppingBag, 
  Check, 
  Heart, 
  SlidersHorizontal,
  Plus,
  Tag,
  ArrowRight,
  ShieldCheck,
  Bot
} from 'lucide-react';

interface AIChefModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIChefModal: React.FC<AIChefModalProps> = ({ isOpen, onClose }) => {
  const { addItem, setIsCartOpen } = useCart();
  const { addToast } = useSystem();

  const [dietary, setDietary] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(35);
  const [cravingQuery, setCravingQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'DISHES' | 'BUNDLES'>('DISHES');

  if (!isOpen) return null;

  const recommendations = ApiService.getAIRecommendations(dietary, maxPrice, cravingQuery);
  const bundles = ApiService.getAIMealBundles();

  const promptPresets = [
    { label: '🍕 Date Night Italian', query: 'truffle', diet: 'ALL' },
    { label: '🥗 High-Protein Fitness Bowl', query: 'protein', diet: 'VEGAN' },
    { label: '🍔 Juicy Wagyu Smash Burgers', query: 'wagyu', diet: 'ALL' },
    { label: '⚡ Fast Delivery Under 20m', query: '', diet: 'ALL' },
    { label: '🌱 Pure Plant-Based', query: '', diet: 'VEGAN' }
  ];

  const handleApplyPreset = (preset: { query: string; diet: string }) => {
    setCravingQuery(preset.query);
    setDietary(preset.diet);
  };

  const handleAddRecommendation = (rec: AIRecommendation) => {
    const menuItem: MenuItem = {
      item_id: rec.dish_id,
      restaurant_id: rec.restaurant_id,
      name: rec.dish_name,
      description: rec.reason,
      price: rec.price,
      category: 'Chef AI Pick',
      imageUrl: rec.imageUrl,
      isAvailable: true,
      prepTimeMinutes: rec.prepTimeMin,
      calories: rec.calories
    };

    const rest = INITIAL_RESTAURANTS.find(r => r.restaurant_id === rec.restaurant_id) || INITIAL_RESTAURANTS[0];
    addItem(menuItem, rest);
    addToast({
      type: 'success',
      title: 'Added AI Recommendation!',
      message: `${rec.dish_name} from ${rec.restaurant_name} placed in your basket.`,
      duration: 3500
    });
    setIsCartOpen(true);
    onClose();
  };

  const handleAddBundle = (bundle: AIMealBundle) => {
    const rest = INITIAL_RESTAURANTS.find(r => r.restaurant_id === bundle.restaurantId) || INITIAL_RESTAURANTS[0];
    bundle.items.forEach(item => {
      addItem(item, rest);
    });

    addToast({
      type: 'success',
      title: `Added "${bundle.title}" Bundle!`,
      message: `${bundle.items.length} items added with ${bundle.discountPercent}% AI bundle savings.`,
      duration: 4500
    });
    setIsCartOpen(true);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 rounded-3xl shadow-2xl max-w-2xl w-full border border-purple-500/30 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with AI Gradient */}
        <div className="bg-gradient-to-r from-violet-950 via-purple-900 to-indigo-950 text-white p-6 border-b border-purple-800/50 flex items-start justify-between relative overflow-hidden">
          <div className="absolute right-0 top-0 w-48 h-48 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">
                  Chef QuickBite AI Concierge
                </h3>
                <span className="text-[10px] bg-white/20 text-purple-200 font-mono font-bold px-2 py-0.5 rounded-full border border-white/25">
                  GEMINI CORE v3.1
                </span>
              </div>
              <p className="text-xs text-purple-200/80 mt-0.5">
                Contextual meal recommendations matching your palate, diet preferences, and budget
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-purple-300 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition relative z-10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Preset Prompts */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 space-y-3">
          
          {/* Craving Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="What are you craving? (e.g., spicy noodles, truffle pizza, protein salad)..."
              value={cravingQuery}
              onChange={e => setCravingQuery(e.target.value)}
              className="w-full bg-slate-950 text-slate-100 pl-10 pr-4 py-2.5 rounded-xl text-xs border border-purple-500/30 focus:outline-none focus:border-purple-400 placeholder:text-slate-500"
            />
          </div>

          {/* Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            {promptPresets.map(p => (
              <button
                key={p.label}
                onClick={() => handleApplyPreset(p)}
                className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-medium border border-slate-700 transition shrink-0 flex items-center gap-1"
              >
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1 border-t border-slate-800/80">
            
            {/* Dietary Filter */}
            <div className="flex items-center gap-1 overflow-x-auto">
              {(['ALL', 'VEG', 'VEGAN', 'GLUTEN_FREE'] as const).map(tag => (
                <button
                  key={tag}
                  onClick={() => setDietary(tag)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    dietary === tag
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Price Slider */}
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span>Budget:</span>
              <input
                type="range"
                min="10"
                max="50"
                step="2"
                value={maxPrice}
                onChange={e => setMaxPrice(parseInt(e.target.value))}
                className="w-24 accent-purple-500 cursor-pointer"
              />
              <span className="font-mono font-bold text-purple-300 w-10">
                ${maxPrice}
              </span>
            </div>

            {/* Mode switcher: Dishes vs Bundles */}
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg text-[11px]">
              <button
                onClick={() => setActiveTab('DISHES')}
                className={`px-3 py-1 rounded-md font-bold transition ${
                  activeTab === 'DISHES' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400'
                }`}
              >
                Dishes
              </button>
              <button
                onClick={() => setActiveTab('BUNDLES')}
                className={`px-3 py-1 rounded-md font-bold transition ${
                  activeTab === 'BUNDLES' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400'
                }`}
              >
                Combos ({bundles.length})
              </button>
            </div>

          </div>

        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {activeTab === 'DISHES' && (
            <div className="space-y-3">
              {recommendations.map(rec => (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-purple-500/50 transition-all flex flex-col sm:flex-row gap-4 items-center group"
                >
                  <img
                    src={rec.imageUrl}
                    alt={rec.dish_name}
                    className="w-full sm:w-28 h-24 rounded-xl object-cover border border-slate-800 shrink-0 group-hover:scale-102 transition-transform"
                  />

                  <div className="flex-1 min-w-0 space-y-1.5 text-xs w-full">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono font-bold px-2 py-0.5 rounded-full border border-purple-500/30 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-purple-400" />
                          {rec.matchScore}% Match
                        </span>
                        <span className="text-slate-400 text-[11px] truncate">
                          {rec.restaurant_name}
                        </span>
                      </div>

                      <span className="text-sm font-black text-white font-mono">
                        ${rec.price.toFixed(2)}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-white">
                      {rec.dish_name}
                    </h4>

                    {/* AI Explanation */}
                    <p className="text-[11px] text-purple-200/80 leading-relaxed italic bg-purple-950/20 p-2 rounded-lg border border-purple-900/30">
                      "{rec.reason}"
                    </p>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-3 text-[10px] text-slate-400">
                        <span>⏱ ~{rec.prepTimeMin}m prep</span>
                        {rec.calories && <span>🔥 {rec.calories} kcal</span>}
                      </div>

                      <button
                        onClick={() => handleAddRecommendation(rec)}
                        className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition shadow-md shadow-purple-600/20 flex items-center gap-1.5 active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'BUNDLES' && (
            <div className="space-y-4">
              {bundles.map(bundle => (
                <div
                  key={bundle.bundleId}
                  className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 to-purple-950/30 border border-purple-500/40 shadow-xl space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/30">
                          {bundle.tag}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          {bundle.restaurantName}
                        </span>
                      </div>
                      <h4 className="text-base font-bold text-white mt-1">
                        {bundle.title}
                      </h4>
                      <p className="text-xs text-slate-300 mt-0.5">
                        {bundle.subtitle}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black text-emerald-400">
                        ${bundle.bundlePrice.toFixed(2)}
                      </div>
                      <div className="text-[11px] text-slate-500 line-through">
                        ${bundle.originalPrice.toFixed(2)}
                      </div>
                      <span className="text-[10px] text-orange-400 font-bold">
                        Save {bundle.discountPercent}%
                      </span>
                    </div>
                  </div>

                  {/* Included Items Checklist */}
                  <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 space-y-2 text-xs">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Included Dishes:</span>
                    <div className="space-y-1.5">
                      {bundle.items.map(item => (
                        <div key={item.item_id} className="flex items-center justify-between text-slate-300 text-[11px]">
                          <span className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            {item.name}
                          </span>
                          <span className="font-mono text-slate-400">${item.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] text-purple-200/80 italic">
                    "{bundle.matchReason}"
                  </p>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleAddBundle(bundle)}
                      className="w-full sm:w-auto px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold text-xs transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add Complete Feast (${bundle.bundlePrice.toFixed(2)})</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 text-center text-[11px] text-slate-400">
          Powered by QuickBite AI Culinary Embeddings • Instant One-Click Cart Checkout
        </div>

      </div>
    </div>
  );
};
