import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Order, OrderItem, OrderStatus, Payment, PaymentMethod } from '../types';
import { ApiService } from '../services/api';
import { useAuth } from './AuthContext';
import { useSystem } from './SystemContext';

interface OrderContextType {
  orders: Order[];
  activeTrackingOrder: Order | null;
  setActiveTrackingOrder: (order: Order | null) => void;
  inboundOrders: Order[];
  loadOrders: () => Promise<void>;
  placeOrder: (params: {
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    subtotal: number;
    surgeMultiplier: number;
    surgeFee: number;
    deliveryFee: number;
    tax: number;
    promoCode?: string;
    discountAmount?: number;
    totalAmount: number;
    restaurantId: string;
    restaurantName: string;
    items: OrderItem[];
  }) => Promise<{ order: Order; payment: Payment }>;
  acceptOrder: (orderId: string) => Promise<void>;
  rejectOrder: (orderId: string, reason: string) => Promise<void>;
  updateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  isProcessing: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { addToast, refreshTraces } = useSystem();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const loadOrders = useCallback(async () => {
    try {
      const all = await ApiService.getOrders();
      setOrders(all);
      setActiveTrackingOrder(currentOrder => {
        if (!currentOrder) return null;
        return all.find(order => order.order_id === currentOrder.order_id) || currentOrder;
      });
    } catch (err) {
      console.error('Failed to load orders:', err);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 3000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  // Orders waiting for operator decision for current restaurant
  const inboundOrders = orders.filter(
    o => o.status === 'PLACED' && (user?.role === 'ADMIN' || o.restaurant_id === user?.restaurant_id)
  );

  const placeOrder = async (params: {
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    subtotal: number;
    surgeMultiplier: number;
    surgeFee: number;
    deliveryFee: number;
    tax: number;
    promoCode?: string;
    discountAmount?: number;
    totalAmount: number;
    restaurantId: string;
    restaurantName: string;
    items: OrderItem[];
  }): Promise<{ order: Order; payment: Payment }> => {
    setIsProcessing(true);
    try {
      const result = await ApiService.placeOrderAndPay({
        userId: user?.user_id || 'usr-guest',
        userName: user?.name || 'Guest User',
        restaurantId: params.restaurantId,
        restaurantName: params.restaurantName,
        items: params.items,
        subtotal: params.subtotal,
        surgeMultiplier: params.surgeMultiplier,
        surgeFee: params.surgeFee,
        deliveryFee: params.deliveryFee,
        tax: params.tax,
        promoCode: params.promoCode,
        discountAmount: params.discountAmount,
        totalAmount: params.totalAmount,
        deliveryAddress: params.deliveryAddress,
        paymentMethod: params.paymentMethod,
      });

      await loadOrders();
      setActiveTrackingOrder(result.order);
      refreshTraces();

      addToast({
        type: 'success',
        title: 'Order Placed & Paid!',
        message: `Order #${result.order.order_id} verified by Payment Service via Eureka Gateway.`,
        duration: 5000,
      });

      return result;
    } finally {
      setIsProcessing(false);
    }
  };

  const acceptOrder = async (orderId: string) => {
    setIsProcessing(true);
    try {
      const updated = await ApiService.updateOrderStatus(orderId, 'ACCEPTED');
      if (updated) {
        await loadOrders();
        refreshTraces();
        addToast({
          type: 'success',
          title: 'Order Accepted',
          message: `Order #${orderId} accepted! Kitchen notified to start preparation.`,
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const rejectOrder = async (orderId: string, reason: string) => {
    setIsProcessing(true);
    try {
      const updated = await ApiService.updateOrderStatus(orderId, 'REJECTED', reason);
      if (updated) {
        await loadOrders();
        refreshTraces();
        addToast({
          type: 'warning',
          title: 'Order Rejected & Refunded',
          message: `Order #${orderId} rejected (${reason}). Inter-service refund dispatched to Payment Service.`,
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    setIsProcessing(true);
    try {
      const updated = await ApiService.updateOrderStatus(orderId, status);
      if (updated) {
        await loadOrders();
        refreshTraces();
        addToast({
          type: 'info',
          title: 'Order State Updated',
          message: `Order #${orderId} status changed to ${status.replace(/_/g, ' ')}.`,
        });
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeTrackingOrder,
        setActiveTrackingOrder,
        inboundOrders,
        loadOrders,
        placeOrder,
        acceptOrder,
        rejectOrder,
        updateStatus,
        isProcessing,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};
