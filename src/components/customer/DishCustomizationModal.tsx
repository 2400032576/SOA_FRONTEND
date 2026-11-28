import React, { useState, useMemo } from 'react';
import { MenuItem, Restaurant, SelectedCustomization } from '../../types';
import { useCart } from '../../context/CartContext';
import { X, Flame, Plus, Minus, Check, Sparkles, ChefHat } from 'lucide-react';

interface DishCustomizationModalProps {
  item: MenuItem;
  restaurant: Restaurant;
  isOpen: boolean;
  onClose: () => void;
}

type PortionSize = 'Regular' | 'Large' | 'Combo';
type SpiceLevel = 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';

export const DishCustomizationModal: React.FC<DishCustomizationModalProps> = ({
  item,
  restaurant,
  isOpen,
  onClose,
}) => {
  const { addCustomizedItem } = useCart();

  const [portionSize, setPortionSize] = useState<PortionSize>('Regular');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('Medium');
  const [instructions, setInstructions] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>(() => {
    // Initialize required single groups with default first option
    const initial: Record<string, string[]> = {};
    if (item.customizationGroups) {
      item.customizationGroups.forEach(group => {
        if (group.type === 'SINGLE' && group.options.length > 0) {
          initial[group.id] = [group.options[0].id];
        } else {
          initial[group.id] = [];
        }
      });
    }
    return initial;
  });

  // Portion upgrade pricing
  const portionUpgradePrice = useMemo(() => {
    if (portionSize === 'Large') return 3.50;
    if (portionSize === 'Combo') return 5.50;
    return 0;
  }, [portionSize]);

  // Selected options pricing
  const customizationsList = useMemo<SelectedCustomization[]>(() => {
    const list: SelectedCustomization[] = [];
    if (!item.customizationGroups) return list;

    item.customizationGroups.forEach(group => {
      const chosenIds = selectedOptions[group.id] || [];
      group.options.forEach(opt => {
        if (chosenIds.includes(opt.id)) {
          list.push({
            groupId: group.id,
            groupTitle: group.title,
            optionId: opt.id,
            optionName: opt.name,
            price: opt.price
          });
        }
      });
    });
    return list;
  }, [item.customizationGroups, selectedOptions]);

  const customizationPrice = useMemo(() => {
    return customizationsList.reduce((sum, c) => sum + c.price, 0);
  }, [customizationsList]);

  const unitPrice = useMemo(() => {
    return Number((item.price + portionUpgradePrice + customizationPrice).toFixed(2));
  }, [item.price, portionUpgradePrice, customizationPrice]);

  const totalPrice = useMemo(() => {
    return Number((unitPrice * quantity).toFixed(2));
  }, [unitPrice, quantity]);

  if (!isOpen) return null;

  const toggleOption = (groupId: string, optionId: string, groupType: 'SINGLE' | 'MULTI') => {
    setSelectedOptions(prev => {
      const current = prev[groupId] || [];
      if (groupType === 'SINGLE') {
        return { ...prev, [groupId]: [optionId] };
      } else {
        if (current.includes(optionId)) {
          return { ...prev, [groupId]: current.filter(id => id !== optionId) };
        } else {
          return { ...prev, [groupId]: [...current, optionId] };
        }
      }
    });
  };

  const handleAddToCart = () => {
    addCustomizedItem({
      item,
      restaurant,
      customizations: customizationsList,
      portionSize,
      spiceLevel,
      instructions,
      quantity
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div 
        className="relative bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Header Hero Image */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden shrink-0 bg-neutral-800">
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-3 right-3 p-2 bg-neutral-900/80 hover:bg-neutral-800 text-white rounded-full border border-neutral-700 transition shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-3 left-4 right-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {item.category}
              </span>
              {item.badge && (
                <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {item.badge}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white drop-shadow-md">{item.name}</h2>
            <p className="text-xs sm:text-sm text-neutral-300 line-clamp-2 mt-0.5">{item.description}</p>
          </div>
        </div>

        {/* Scrollable Customization Options */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-neutral-200 divide-y divide-neutral-800/80">
          {/* Portion Size */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold uppercase tracking-wider text-neutral-400">Select Portion Size</span>
              <span className="text-xs text-amber-400 font-medium">Required</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['Regular', 'Large', 'Combo'] as PortionSize[]).map(size => {
                const isSelected = portionSize === size;
                const extra = size === 'Large' ? '+$3.50' : size === 'Combo' ? '+$5.50 (Side + Drink)' : 'Base';
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setPortionSize(size)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      isSelected 
                        ? 'border-amber-500 bg-amber-500/10 text-white ring-1 ring-amber-500/50 shadow-md shadow-amber-950/20' 
                        : 'border-neutral-800 bg-neutral-950/50 hover:border-neutral-700 text-neutral-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">{size}</span>
                      {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                    </div>
                    <span className="text-xs text-neutral-400 block">{extra}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spice Level */}
          <div className="pt-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-red-400" /> Spice Heat Level
              </span>
              <span className="text-xs text-neutral-500">Optional</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['Mild', 'Medium', 'Hot', 'Extra Hot'] as SpiceLevel[]).map(level => {
                const isSelected = spiceLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSpiceLevel(level)}
                    className={`py-2 px-3 rounded-lg border text-center text-xs font-medium transition ${
                      isSelected
                        ? 'border-red-500 bg-red-500/15 text-white ring-1 ring-red-500/40'
                        : 'border-neutral-800 bg-neutral-950/50 text-neutral-400 hover:border-neutral-700'
                    }`}
                  >
                    {level === 'Mild' && '🌿 Mild'}
                    {level === 'Medium' && '🌶️ Medium'}
                    {level === 'Hot' && '🔥 Hot'}
                    {level === 'Extra Hot' && '🔥🔥 Inferno'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Item Customization Groups */}
          {item.customizationGroups && item.customizationGroups.map(group => {
            const chosen = selectedOptions[group.id] || [];
            return (
              <div key={group.id} className="pt-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold uppercase tracking-wider text-neutral-400">{group.title}</span>
                  <span className="text-xs text-neutral-500">{group.type === 'SINGLE' ? 'Pick 1' : 'Choose multiple'}</span>
                </div>
                <div className="space-y-2">
                  {group.options.map(option => {
                    const isChecked = chosen.includes(option.id);
                    return (
                      <div
                        key={option.id}
                        onClick={() => toggleOption(group.id, option.id, group.type)}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          isChecked 
                            ? 'border-amber-500/60 bg-amber-500/10 text-white' 
                            : 'border-neutral-800/80 bg-neutral-950/40 text-neutral-300 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded flex items-center justify-center border ${
                            isChecked 
                              ? 'bg-amber-500 border-amber-500 text-black' 
                              : 'border-neutral-700 bg-neutral-900'
                          } ${group.type === 'SINGLE' ? 'rounded-full' : 'rounded'}`}>
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <span className="text-sm font-medium">{option.name}</span>
                        </div>
                        <span className="text-sm font-mono text-amber-400">
                          {option.price > 0 ? `+$${option.price.toFixed(2)}` : 'Free'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Kitchen / Special Cooking Notes */}
          <div className="pt-5">
            <label className="text-sm font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5 mb-2">
              <ChefHat className="w-4 h-4 text-amber-400" /> Chef Cooking Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="e.g., Dressing on the side, extra crispy, no cutlery please..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition resize-none"
            />
          </div>
        </div>

        {/* Modal Footer with Stepper & Add Button */}
        <div className="shrink-0 p-4 sm:p-5 bg-neutral-950 border-t border-neutral-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-xl p-1.5">
            <button
              type="button"
              disabled={quantity <= 1}
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="p-1.5 text-neutral-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-bold text-neutral-100 text-sm">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity(q => q + 1)}
              className="p-1.5 text-neutral-400 hover:text-white transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 font-bold text-sm sm:text-base flex items-center justify-between shadow-lg shadow-orange-500/20 active:scale-[0.99] transition"
          >
            <span>Add to Order</span>
            <span className="font-mono bg-black/20 px-2.5 py-0.5 rounded-lg text-neutral-950">${totalPrice.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
