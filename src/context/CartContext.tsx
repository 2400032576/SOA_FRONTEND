import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItem, Restaurant, PromoCode, SelectedCustomization } from '../types';
import { ApiService } from '../services/api';
import { useSystem } from './SystemContext';

export interface CartLineItem {
  cartItemId: string;
  item: MenuItem;
  quantity: number;
  instructions?: string;
  customizations?: SelectedCustomization[];
  portionSize?: 'Regular' | 'Large' | 'Combo';
  spiceLevel?: 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';
  unitPrice: number;
}

interface CartContextType {
  items: CartLineItem[];
  restaurant: Restaurant | null;
  addItem: (item: MenuItem, restaurant: Restaurant) => void;
  addCustomizedItem: (params: {
    item: MenuItem;
    restaurant: Restaurant;
    customizations?: SelectedCustomization[];
    portionSize?: 'Regular' | 'Large' | 'Combo';
    spiceLevel?: 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';
    instructions?: string;
    quantity?: number;
  }) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, delta: number) => void;
  clearCart: () => void;
  appliedPromo: PromoCode | null;
  discountAmount: number;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  itemCount: number;
  subtotal: number;
  surgeMultiplier: number;
  surgeFee: number;
  deliveryFee: number;
  tax: number;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { surgeActive, surgeRate, addToast } = useSystem();
  
  const [items, setItems] = useState<CartLineItem[]>(() => {
    const saved = localStorage.getItem('quickbite_cart_items_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    // Fallback migration from v1
    const oldSaved = localStorage.getItem('quickbite_cart_items_v1');
    if (oldSaved) {
      try {
        const parsed = JSON.parse(oldSaved);
        return parsed.map((p: any) => ({
          cartItemId: p.item.item_id,
          item: p.item,
          quantity: p.quantity,
          instructions: p.instructions || '',
          unitPrice: p.item.price
        }));
      } catch {
        return [];
      }
    }
    return [];
  });

  const [restaurant, setRestaurant] = useState<Restaurant | null>(() => {
    const saved = localStorage.getItem('quickbite_cart_restaurant_v1');
    return saved ? JSON.parse(saved) : null;
  });

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(() => {
    const saved = localStorage.getItem('quickbite_applied_promo_v1');
    return saved ? JSON.parse(saved) : null;
  });

  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('quickbite_cart_items_v2', JSON.stringify(items));
    localStorage.setItem('quickbite_cart_restaurant_v1', JSON.stringify(restaurant));
  }, [items, restaurant]);

  useEffect(() => {
    if (appliedPromo) {
      localStorage.setItem('quickbite_applied_promo_v1', JSON.stringify(appliedPromo));
    } else {
      localStorage.removeItem('quickbite_applied_promo_v1');
    }
  }, [appliedPromo]);

  const addItem = (item: MenuItem, targetRestaurant: Restaurant) => {
    addCustomizedItem({
      item,
      restaurant: targetRestaurant,
      quantity: 1
    });
  };

  const addCustomizedItem = (params: {
    item: MenuItem;
    restaurant: Restaurant;
    customizations?: SelectedCustomization[];
    portionSize?: 'Regular' | 'Large' | 'Combo';
    spiceLevel?: 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';
    instructions?: string;
    quantity?: number;
  }) => {
    const { item, restaurant: targetRestaurant, customizations = [], portionSize, spiceLevel, instructions = '', quantity = 1 } = params;

    if (!item.isAvailable) {
      addToast({
        type: 'error',
        title: 'Item Unavailable',
        message: `"${item.name}" is currently marked out of stock by the restaurant operator.`
      });
      return;
    }

    if (restaurant && restaurant.restaurant_id !== targetRestaurant.restaurant_id && items.length > 0) {
      if (window.confirm(`Your cart already has dishes from "${restaurant.name}". Would you like to clear your cart and start a new order from "${targetRestaurant.name}"?`)) {
        setRestaurant(targetRestaurant);
        setAppliedPromo(null);
        
        let unitPrice = item.price;
        customizations.forEach(c => { unitPrice += c.price; });
        const cartItemId = `${item.item_id}_${portionSize || 'std'}_${spiceLevel || 'std'}_${customizations.map(c => c.optionId).sort().join('-')}`;

        setItems([{
          cartItemId,
          item,
          quantity,
          instructions,
          customizations,
          portionSize,
          spiceLevel,
          unitPrice: Number(unitPrice.toFixed(2))
        }]);

        addToast({
          type: 'info',
          title: 'Cart Updated',
          message: `Cleared previous cart and added "${item.name}".`
        });
      }
      return;
    }

    setRestaurant(targetRestaurant);

    let unitPrice = item.price;
    customizations.forEach(c => { unitPrice += c.price; });
    const cartItemId = `${item.item_id}_${portionSize || 'std'}_${spiceLevel || 'std'}_${customizations.map(c => c.optionId).sort().join('-')}`;

    setItems(prev => {
      const existing = prev.find(line => line.cartItemId === cartItemId);
      if (existing) {
        return prev.map(line =>
          line.cartItemId === cartItemId
            ? { ...line, quantity: line.quantity + quantity, instructions: instructions || line.instructions }
            : line
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          item,
          quantity,
          instructions,
          customizations,
          portionSize,
          spiceLevel,
          unitPrice: Number(unitPrice.toFixed(2))
        }
      ];
    });

    addToast({
      type: 'success',
      title: 'Added to Cart',
      message: `${item.name} added to your basket.`
    });
  };

  const removeItem = (cartItemId: string) => {
    setItems(prev => {
      const updated = prev.filter(line => line.cartItemId !== cartItemId);
      if (updated.length === 0) {
        setRestaurant(null);
        setAppliedPromo(null);
      }
      return updated;
    });
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setItems(prev => {
      const line = prev.find(l => l.cartItemId === cartItemId);
      if (!line) return prev;
      const newQty = line.quantity + delta;
      if (newQty <= 0) {
        const filtered = prev.filter(l => l.cartItemId !== cartItemId);
        if (filtered.length === 0) {
          setRestaurant(null);
          setAppliedPromo(null);
        }
        return filtered;
      }
      return prev.map(l => l.cartItemId === cartItemId ? { ...l, quantity: newQty } : l);
    });
  };

  const clearCart = () => {
    setItems([]);
    setRestaurant(null);
    setAppliedPromo(null);
  };

  const itemCount = items.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = Number(items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0).toFixed(2));
  
  // Promo code calculation
  const applyPromoCode = (code: string): { success: boolean; message: string } => {
    const res = ApiService.validatePromoCode(code, subtotal);
    if (res.valid && res.promo) {
      setAppliedPromo(res.promo);
      addToast({
        type: 'success',
        title: 'Promo Applied!',
        message: res.message
      });
      return { success: true, message: res.message };
    } else {
      addToast({
        type: 'error',
        title: 'Invalid Promo',
        message: res.message
      });
      return { success: false, message: res.message };
    }
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
    addToast({
      type: 'info',
      title: 'Promo Removed',
      message: 'Discount has been removed from order.'
    });
  };

  // Recompute discount whenever subtotal or appliedPromo changes
  let discountAmount = 0;
  if (appliedPromo) {
    if (appliedPromo.discountType === 'PERCENTAGE') {
      discountAmount = (subtotal * appliedPromo.discountValue) / 100;
      if (appliedPromo.maxDiscount) {
        discountAmount = Math.min(discountAmount, appliedPromo.maxDiscount);
      }
    } else if (appliedPromo.discountType === 'FIXED') {
      discountAmount = Math.min(appliedPromo.discountValue, subtotal);
    }
    discountAmount = Number(discountAmount.toFixed(2));
  }

  const surgeMultiplier = surgeActive ? surgeRate : 1.0;
  let surgeFee = surgeActive && surgeRate > 1.0 ? Number((subtotal * (surgeRate - 1.0)).toFixed(2)) : 0.00;
  if (appliedPromo?.discountType === 'NO_SURGE') {
    surgeFee = 0.00;
  }

  let deliveryFee = restaurant ? restaurant.delivery_fee : 0.00;
  if (appliedPromo?.discountType === 'FREE_DELIVERY') {
    deliveryFee = 0.00;
  }

  const tax = Number((subtotal * 0.08).toFixed(2));
  const rawTotal = subtotal + surgeFee + deliveryFee + tax - discountAmount;
  const total = Math.max(0, Number(rawTotal.toFixed(2)));

  return (
    <CartContext.Provider
      value={{
        items,
        restaurant,
        addItem,
        addCustomizedItem,
        removeItem,
        updateQuantity,
        clearCart,
        appliedPromo,
        discountAmount,
        applyPromoCode,
        removePromoCode,
        itemCount,
        subtotal,
        surgeMultiplier,
        surgeFee,
        deliveryFee,
        tax,
        total,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

