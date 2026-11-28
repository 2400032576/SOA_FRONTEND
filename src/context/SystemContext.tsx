import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  ServiceInstance, 
  InterServiceTrace, 
  CircuitBreakerMetrics, 
  CircuitBreakerState, 
  ChaosConfig, 
  KafkaDomainEvent,
  WebSocketNotification,
  WebSocketConnectionState,
  NotificationCategory
} from '../types';
import { ApiService } from '../services/api';
import { WebSocketNotificationService } from '../services/websocket';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
  duration?: number;
}

interface SystemContextType {
  surgeActive: boolean;
  surgeRate: number;
  setSurgeRate: (rate: number) => void;
  toggleSurge: () => void;
  eurekaInstances: ServiceInstance[];
  traces: InterServiceTrace[];
  refreshTraces: () => void;
  triggerBurstLoad: (count?: number) => Promise<void>;
  gatewayMode: 'SIMULATED' | 'REAL_GATEWAY';
  setGatewayMode: (mode: 'SIMULATED' | 'REAL_GATEWAY') => void;
  gatewayUrl: string;
  setGatewayUrl: (url: string) => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  circuitBreakers: CircuitBreakerMetrics[];
  updateCircuitBreaker: (service: string, state: CircuitBreakerState) => void;
  resetCircuitBreaker: (service: string) => void;
  chaosConfigs: ChaosConfig[];
  updateChaosConfig: (config: ChaosConfig) => void;
  kafkaEvents: KafkaDomainEvent[];
  publishKafkaEvent: (event: Omit<KafkaDomainEvent, 'eventId' | 'offset' | 'timestamp'>) => void;

  // Real-time WebSocket Notifications
  notifications: WebSocketNotification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotifications: () => void;
  triggerSimulatedNotification: (category?: NotificationCategory) => void;
  wsConnectionState: WebSocketConnectionState;
  wsLatencyMs: number;
  toggleWebSocketConnection: () => void;
  isAudioChimeEnabled: boolean;
  toggleAudioChime: () => void;

  // Platform Governance
  maintenanceMode: boolean;
  toggleMaintenanceMode: () => void;
  commissionRate: number;
  setCommissionRate: (rate: number) => void;
}

const SystemContext = createContext<SystemContextType | undefined>(undefined);

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [surgeActive, setSurgeActiveState] = useState<boolean>(() => ApiService.isSurgeActive());
  const [surgeRate, setSurgeRateState] = useState<number>(() => ApiService.getSurgeMultiplier());
  const [eurekaInstances, setEurekaInstances] = useState<ServiceInstance[]>(() => ApiService.getEurekaInstances());
  const [traces, setTraces] = useState<InterServiceTrace[]>(() => ApiService.getTraces());
  const [circuitBreakers, setCircuitBreakers] = useState<CircuitBreakerMetrics[]>(() => ApiService.getCircuitBreakers());
  const [chaosConfigs, setChaosConfigs] = useState<ChaosConfig[]>(() => ApiService.getChaosConfigs());
  const [kafkaEvents, setKafkaEvents] = useState<KafkaDomainEvent[]>(() => ApiService.getKafkaEvents());
  const [gatewayMode, setGatewayModeState] = useState<'SIMULATED' | 'REAL_GATEWAY'>('SIMULATED');
  const [gatewayUrl, setGatewayUrlState] = useState<string>('http://localhost:8080');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // WebSocket notifications & state
  const [notifications, setNotifications] = useState<WebSocketNotification[]>(() => ApiService.getNotifications());
  const [wsConnectionState, setWsConnectionState] = useState<WebSocketConnectionState>(() => WebSocketNotificationService.getState());
  const [wsLatencyMs, setWsLatencyMs] = useState<number>(() => WebSocketNotificationService.getLatency());
  const [isAudioChimeEnabled, setIsAudioChimeEnabled] = useState<boolean>(() => WebSocketNotificationService.isAudioEnabled());

  // Governance state
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
  const [commissionRate, setCommissionRateState] = useState<number>(15);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newToast: ToastMessage = { ...toast, id };
    setToasts(prev => [...prev, newToast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, toast.duration || 4500);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Subscribe to real-time WebSocket events
  useEffect(() => {
    const unsubscribeNotif = WebSocketNotificationService.subscribe((notif: WebSocketNotification) => {
      setNotifications(prev => [notif, ...prev.slice(0, 49)]);
      // Also show floating toast
      addToast({
        type: notif.severity === 'ERROR' ? 'error' : notif.severity === 'WARNING' ? 'warning' : notif.severity === 'SUCCESS' ? 'success' : 'info',
        title: notif.title,
        message: notif.message,
        duration: 4000
      });
    });

    const unsubscribeState = WebSocketNotificationService.onStateChange((newState: WebSocketConnectionState) => {
      setWsConnectionState(newState);
      setWsLatencyMs(WebSocketNotificationService.getLatency());
    });

    return () => {
      unsubscribeNotif();
      unsubscribeState();
    };
  }, [addToast]);

  const markNotificationAsRead = (id: string) => {
    const updated = ApiService.markNotificationAsRead(id);
    setNotifications(updated);
  };

  const markAllNotificationsAsRead = () => {
    const updated = ApiService.markAllNotificationsAsRead();
    setNotifications(updated);
  };

  const clearNotifications = () => {
    const updated = ApiService.clearNotifications();
    setNotifications(updated);
  };

  const triggerSimulatedNotification = (category: NotificationCategory = 'ORDER') => {
    const samples: Record<NotificationCategory, { title: string; message: string; severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'; actionLink?: any }> = {
      ORDER: {
        title: 'New Surge Order Incoming',
        message: 'Order #ORD-8820 received +35% surge rush bonus. Dispatching to kitchen.',
        severity: 'SUCCESS',
        actionLink: { view: 'RESTAURANT', label: 'View Kitchen' }
      },
      KITCHEN: {
        title: 'Kitchen Prep Complete',
        message: 'Bella Napoli marked Order #ORD-9821 ready for courier pickup at Counter 1.',
        severity: 'INFO',
        actionLink: { view: 'CUSTOMER', label: 'Order Status' }
      },
      DELIVERY: {
        title: 'Courier 500m Away',
        message: 'Mateo Rossi (Eco-Scooter #19) is approaching customer delivery address.',
        severity: 'INFO',
        actionLink: { view: 'DELIVERY', label: 'Live Radar' }
      },
      SOA: {
        title: 'Resilience4j Circuit Trip Alert',
        message: 'PAYMENT-SERVICE circuit breaker tripped to OPEN state. Fallback route active.',
        severity: 'WARNING',
        actionLink: { view: 'ARCHITECTURE', label: 'Observability' }
      },
      SYSTEM: {
        title: 'Eureka Cluster Heartbeat',
        message: 'All 6 microservices renewed 30s leases. Load balancer weights rebalanced.',
        severity: 'INFO'
      }
    };

    const chosen = samples[category];
    WebSocketNotificationService.broadcastNotification({
      category,
      title: chosen.title,
      message: chosen.message,
      severity: chosen.severity,
      actionLink: chosen.actionLink
    });
  };

  const toggleWebSocketConnection = () => {
    if (wsConnectionState === 'CONNECTED') {
      WebSocketNotificationService.disconnect();
    } else {
      WebSocketNotificationService.reconnect();
    }
  };

  const toggleAudioChime = () => {
    const next = WebSocketNotificationService.toggleAudio();
    setIsAudioChimeEnabled(next);
    addToast({
      type: 'info',
      title: next ? 'Notification Audio Enabled' : 'Notification Audio Muted',
      message: next ? 'WebSocket alert chimes will play for new events.' : 'Audio chime disabled.'
    });
  };

  const toggleMaintenanceMode = () => {
    setMaintenanceMode(prev => {
      const next = !prev;
      addToast({
        type: next ? 'warning' : 'success',
        title: next ? 'Platform Maintenance Mode ENABLED' : 'Platform Resumed Normal Operations',
        message: next ? 'Storefront ordering is paused for maintenance inspection.' : 'Consumers can browse and place orders freely.'
      });
      return next;
    });
  };

  const setCommissionRate = (rate: number) => {
    ApiService.updateCommissionRate(rate);
    setCommissionRateState(rate);
    addToast({
      type: 'info',
      title: `Platform Commission Set to ${rate}%`,
      message: 'Platform revenue share updated across all partner restaurant transactions.'
    });
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const setSurgeRate = (rate: number) => {
    ApiService.setSurgeMultiplier(rate);
    setSurgeRateState(rate);
    const active = rate > 1.0;
    setSurgeActiveState(active);
    setEurekaInstances(ApiService.getEurekaInstances());

    addToast({
      type: active ? 'warning' : 'info',
      title: active ? `Surge Rate Set to ${rate.toFixed(2)}x` : 'Surge Deactivated',
      message: active
        ? `Peak dining fee multiplier updated. Eureka load balancing adapting to rush traffic.`
        : `Normal base rates restored across all restaurant partners.`,
    });
  };

  const toggleSurge = () => {
    const next = !surgeActive;
    const newRate = next ? 1.35 : 1.0;
    ApiService.setSurgeMultiplier(newRate);
    setSurgeActiveState(next);
    setSurgeRateState(newRate);
    setEurekaInstances(ApiService.getEurekaInstances());
    
    addToast({
      type: next ? 'warning' : 'info',
      title: next ? 'Peak Dining Surge Active (+35%)' : 'Standard Traffic Restored',
      message: next 
        ? 'High traffic surge detected! Demand-driven pricing and Eureka load balancing active across microservices.' 
        : 'Peak traffic normalized. Standard delivery and item rates applied.',
    });
  };

  const triggerBurstLoad = async (count: number = 300) => {
    await ApiService.simulateBurstTraffic(count);
    setTraces(ApiService.getTraces());
    setEurekaInstances(ApiService.getEurekaInstances());
    setKafkaEvents(ApiService.getKafkaEvents());
    addToast({
      type: 'warning',
      title: `⚡ Load Test: ${count} Requests Dispatched`,
      message: 'Eureka RoundRobin & Spring Cloud Gateway processed peak spike with 0% dropped packets.',
    });
  };

  const refreshTraces = () => {
    setTraces(ApiService.getTraces());
    setEurekaInstances(ApiService.getEurekaInstances());
    setCircuitBreakers(ApiService.getCircuitBreakers());
    setKafkaEvents(ApiService.getKafkaEvents());
  };

  const updateCircuitBreaker = (service: string, state: CircuitBreakerState) => {
    const updated = ApiService.updateCircuitBreakerState(service, state);
    setCircuitBreakers(updated);
    addToast({
      type: state === 'CLOSED' ? 'success' : state === 'OPEN' ? 'error' : 'warning',
      title: `Circuit Breaker [${service}] -> ${state}`,
      message: `Resilience4j trip state changed to ${state}. Traffic routing updated accordingly.`
    });
  };

  const resetCircuitBreaker = (service: string) => {
    const updated = ApiService.resetCircuitBreaker(service);
    setCircuitBreakers(updated);
    addToast({
      type: 'success',
      title: `Circuit Breaker [${service}] Reset`,
      message: 'Failure counters cleared. Circuit is now CLOSED.'
    });
  };

  const updateChaosConfig = (config: ChaosConfig) => {
    const updated = ApiService.updateChaosConfig(config);
    setChaosConfigs(updated);
    addToast({
      type: config.enabled ? 'warning' : 'info',
      title: `Chaos Monkey: ${config.service}`,
      message: config.enabled ? `Fault injected: ${config.faultType} (${config.latencyMs}ms delay)` : `Chaos fault disabled.`
    });
  };

  const publishKafkaEvent = (event: Omit<KafkaDomainEvent, 'eventId' | 'offset' | 'timestamp'>) => {
    const created = ApiService.publishKafkaEvent(event);
    setKafkaEvents(prev => [created, ...prev.slice(0, 49)]);
  };

  const setGatewayMode = (mode: 'SIMULATED' | 'REAL_GATEWAY') => {
    setGatewayModeState(mode);
    addToast({
      type: 'info',
      title: 'Gateway Mode Updated',
      message: mode === 'REAL_GATEWAY' 
        ? `API requests routed through Spring Cloud Gateway at ${gatewayUrl}` 
        : 'Operating in High-Fidelity Microservices Simulation Mode',
    });
  };

  const setGatewayUrl = (url: string) => {
    setGatewayUrlState(url);
  };

  // Poll traces, Kafka events, service health and Eureka instances periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setTraces(ApiService.getTraces());
      setEurekaInstances(ApiService.getEurekaInstances());
      setCircuitBreakers(ApiService.getCircuitBreakers());
      setKafkaEvents(ApiService.getKafkaEvents());
      setWsLatencyMs(WebSocketNotificationService.getLatency());
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <SystemContext.Provider
      value={{
        surgeActive,
        surgeRate,
        setSurgeRate,
        toggleSurge,
        eurekaInstances,
        traces,
        refreshTraces,
        triggerBurstLoad,
        gatewayMode,
        setGatewayMode,
        gatewayUrl,
        setGatewayUrl,
        toasts,
        addToast,
        removeToast,
        circuitBreakers,
        updateCircuitBreaker,
        resetCircuitBreaker,
        chaosConfigs,
        updateChaosConfig,
        kafkaEvents,
        publishKafkaEvent,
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
        toggleAudioChime,
        maintenanceMode,
        toggleMaintenanceMode,
        commissionRate,
        setCommissionRate
      }}
    >
      {children}
    </SystemContext.Provider>
  );
};

export const useSystem = () => {
  const context = useContext(SystemContext);
  if (!context) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
};
