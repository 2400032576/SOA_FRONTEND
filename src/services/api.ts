// Centralized API and Microservices Communication Layer for QuickBite
import { 
  Restaurant, 
  MenuItem, 
  Order, 
  OrderItem,
  Payment, 
  User, 
  ServiceInstance, 
  InterServiceTrace, 
  PaymentMethod,
  OrderStatus,
  PromoCode,
  CircuitBreakerMetrics,
  CircuitBreakerState,
  ChaosConfig,
  KafkaDomainEvent,
  RiderProfile,
  DeliveryOffer,
  DeliveryTask,
  DeliveryStatus,
  ServiceHealthMetrics,
  DistributedTraceSpan,
  BusinessAnalytics,
  AIRecommendation,
  AIMealBundle,
  WebSocketNotification
} from '../types';
import { 
  INITIAL_RESTAURANTS, 
  INITIAL_MENU_ITEMS, 
  INITIAL_ORDERS, 
  INITIAL_PAYMENTS, 
  INITIAL_MICROSERVICES,
  INITIAL_USERS,
  INITIAL_PROMOS,
  INITIAL_CIRCUIT_BREAKERS,
  INITIAL_CHAOS_CONFIGS,
  INITIAL_KAFKA_EVENTS,
  INITIAL_RIDER_PROFILE,
  INITIAL_DELIVERY_OFFERS,
  INITIAL_SERVICE_HEALTH,
  INITIAL_BUSINESS_ANALYTICS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_AI_BUNDLES,
  INITIAL_WEBSOCKET_NOTIFICATIONS
} from './mockData';
import { WebSocketNotificationService } from './websocket';
import { BACKEND_ENABLED, backendRequest } from './backend';

const STORAGE_KEYS = {
  RESTAURANTS: 'quickbite_restaurants_v1',
  MENU_ITEMS: 'quickbite_menu_items_v1',
  ORDERS: 'quickbite_orders_v1',
  PAYMENTS: 'quickbite_payments_v1',
  CURRENT_USER: 'quickbite_current_user_v1',
  GATEWAY_MODE: 'quickbite_gateway_mode_v1', // 'SIMULATED' | 'REAL_GATEWAY'
  GATEWAY_URL: 'quickbite_gateway_url_v1',
  TRACES: 'quickbite_traces_v1',
  SURGE_ENABLED: 'quickbite_surge_enabled_v1',
  PROMOS: 'quickbite_promos_v1',
  CIRCUIT_BREAKERS: 'quickbite_circuit_breakers_v1',
  CHAOS_CONFIGS: 'quickbite_chaos_configs_v1',
  KAFKA_EVENTS: 'quickbite_kafka_events_v1',
  RIDER_PROFILE: 'quickbite_rider_profile_v1',
  DELIVERY_OFFERS: 'quickbite_delivery_offers_v1',
  DELIVERY_TASKS: 'quickbite_delivery_tasks_v1',
  SERVICE_HEALTH: 'quickbite_service_health_v1',
  BUSINESS_ANALYTICS: 'quickbite_business_analytics_v1',
  NOTIFICATIONS: 'quickbite_notifications_v1',
};

// Helper: load from localStorage or seed
function loadStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to write to localStorage key "${key}":`, err);
  }
}

export class ApiService {
  private static restaurants: Restaurant[] = loadStorage(STORAGE_KEYS.RESTAURANTS, INITIAL_RESTAURANTS);
  private static menuItems: MenuItem[] = loadStorage(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
  private static orders: Order[] = loadStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  private static payments: Payment[] = loadStorage(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS);
  private static promos: PromoCode[] = loadStorage(STORAGE_KEYS.PROMOS, INITIAL_PROMOS);
  private static circuitBreakers: CircuitBreakerMetrics[] = loadStorage(STORAGE_KEYS.CIRCUIT_BREAKERS, INITIAL_CIRCUIT_BREAKERS);
  private static chaosConfigs: ChaosConfig[] = loadStorage(STORAGE_KEYS.CHAOS_CONFIGS, INITIAL_CHAOS_CONFIGS);
  private static kafkaEvents: KafkaDomainEvent[] = loadStorage(STORAGE_KEYS.KAFKA_EVENTS, INITIAL_KAFKA_EVENTS);
  private static riderProfile: RiderProfile = loadStorage(STORAGE_KEYS.RIDER_PROFILE, INITIAL_RIDER_PROFILE);
  private static deliveryOffers: DeliveryOffer[] = loadStorage(STORAGE_KEYS.DELIVERY_OFFERS, INITIAL_DELIVERY_OFFERS);
  private static deliveryTasks: DeliveryTask[] = loadStorage(STORAGE_KEYS.DELIVERY_TASKS, []);
  private static serviceHealth: ServiceHealthMetrics[] = loadStorage(STORAGE_KEYS.SERVICE_HEALTH, INITIAL_SERVICE_HEALTH);
  private static businessAnalytics: BusinessAnalytics = loadStorage(STORAGE_KEYS.BUSINESS_ANALYTICS, INITIAL_BUSINESS_ANALYTICS);
  private static notifications: WebSocketNotification[] = loadStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_WEBSOCKET_NOTIFICATIONS);
  private static traces: InterServiceTrace[] = loadStorage(STORAGE_KEYS.TRACES, [
    {
      trace_id: 'TRC-9821-INIT',
      timestamp: new Date(Date.now() - 4 * 60 * 1000).toISOString(),
      source_service: 'API-GATEWAY:8080',
      target_service: 'ORDER-SERVICE:8083',
      endpoint: '/api/orders',
      method: 'POST',
      status_code: 201,
      latency_ms: 42,
      feign_client_used: false,
      load_balancer: 'RoundRobin',
      payload_summary: 'Created ORD-9821 with 2 items for Bella Napoli'
    },
    {
      trace_id: 'TRC-9821-FEIGN-PAY',
      timestamp: new Date(Date.now() - 4 * 60 * 1000 + 15).toISOString(),
      source_service: 'ORDER-SERVICE:8083',
      target_service: 'PAYMENT-SERVICE:8084',
      endpoint: '/api/payments/charge',
      method: 'POST',
      status_code: 200,
      latency_ms: 68,
      feign_client_used: true,
      load_balancer: 'RoundRobin',
      payload_summary: 'Processed $31.83 (Auth Confirmed via Eureka)'
    }
  ]);

  // Network Simulation Helpers
  private static async simulateNetworkDelay(minMs = 150, maxMs = 400): Promise<void> {
    const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  // --- SURGE PRICING MANAGEMENT ---
  public static isSurgeActive(): boolean {
    return loadStorage(STORAGE_KEYS.SURGE_ENABLED, false);
  }

  public static setSurgeActive(active: boolean): void {
    saveStorage(STORAGE_KEYS.SURGE_ENABLED, active);
  }

  public static getSurgeMultiplier(): number {
    if (!this.isSurgeActive()) return 1.0;
    return loadStorage('quickbite_surge_rate_v1', 1.35);
  }

  public static setSurgeMultiplier(multiplier: number): void {
    saveStorage('quickbite_surge_rate_v1', multiplier);
    if (multiplier > 1.0) {
      this.setSurgeActive(true);
    } else {
      this.setSurgeActive(false);
    }
  }

  // --- TRACES & TELEMETRY ---
  public static getTraces(): InterServiceTrace[] {
    return [...this.traces];
  }

  public static addTrace(trace: Omit<InterServiceTrace, 'trace_id' | 'timestamp'>): InterServiceTrace {
    const newTrace: InterServiceTrace = {
      trace_id: `TRC-${Date.now().toString(36).toUpperCase()}`,
      timestamp: new Date().toISOString(),
      ...trace
    };
    this.traces = [newTrace, ...this.traces.slice(0, 49)];
    saveStorage(STORAGE_KEYS.TRACES, this.traces);
    return newTrace;
  }

  // --- RESTAURANT SERVICE (API Gateway route: /api/restaurants) ---
  public static async getRestaurants(): Promise<Restaurant[]> {
    if (BACKEND_ENABLED) return backendRequest<Restaurant[]>('/restaurants');
    await this.simulateNetworkDelay(100, 250);
    this.addTrace({
      source_service: 'API-GATEWAY:8080',
      target_service: 'RESTAURANT-SERVICE:8082',
      endpoint: '/api/restaurants',
      method: 'GET',
      status_code: 200,
      latency_ms: 38,
      feign_client_used: false,
      load_balancer: 'RoundRobin',
      payload_summary: `Fetched ${this.restaurants.length} active restaurant profiles`
    });

    const surge = this.getSurgeMultiplier();
    return this.restaurants.map(r => ({
      ...r,
      surge_multiplier: surge
    }));
  }

  public static async getRestaurantById(restaurantId: string): Promise<Restaurant | undefined> {
    if (BACKEND_ENABLED) return backendRequest<Restaurant | undefined>(`/restaurants/${restaurantId}`);
    await this.simulateNetworkDelay(50, 150);
    const rest = this.restaurants.find(r => r.restaurant_id === restaurantId);
    if (rest) {
      return { ...rest, surge_multiplier: this.getSurgeMultiplier() };
    }
    return undefined;
  }

  public static async updateRestaurant(restaurant: Restaurant): Promise<Restaurant> {
    if (BACKEND_ENABLED) {
      return backendRequest<Restaurant>(`/restaurants/${restaurant.restaurant_id}`, {
        method: 'PUT',
        body: JSON.stringify(restaurant),
      });
    }
    await this.simulateNetworkDelay(120, 200);
    const index = this.restaurants.findIndex(r => r.restaurant_id === restaurant.restaurant_id);
    if (index !== -1) {
      this.restaurants[index] = { ...restaurant };
      saveStorage(STORAGE_KEYS.RESTAURANTS, this.restaurants);
      this.addTrace({
        source_service: 'API-GATEWAY:8080',
        target_service: 'RESTAURANT-SERVICE:8082',
        endpoint: `/api/restaurants/${restaurant.restaurant_id}`,
        method: 'PUT',
        status_code: 200,
        latency_ms: 54,
        feign_client_used: false,
        load_balancer: 'RoundRobin',
        payload_summary: `Updated profile details for "${restaurant.name}"`
      });
    }
    return restaurant;
  }

  // --- MENU SERVICE (Part of Restaurant Service) ---
  public static async getMenuItems(restaurantId?: string): Promise<MenuItem[]> {
    if (BACKEND_ENABLED) {
      const query = restaurantId ? `?restaurantId=${encodeURIComponent(restaurantId)}` : '';
      return backendRequest<MenuItem[]>(`/restaurants/menu${query}`);
    }
    await this.simulateNetworkDelay(80, 200);
    if (restaurantId) {
      return this.menuItems.filter(item => item.restaurant_id === restaurantId);
    }
    return [...this.menuItems];
  }

  public static async updateMenuItemAvailability(itemId: string, isAvailable: boolean): Promise<MenuItem | null> {
    if (BACKEND_ENABLED) {
      return backendRequest<MenuItem>(`/restaurants/menu/${itemId}/availability`, {
        method: 'PUT',
        body: JSON.stringify({ isAvailable }),
      });
    }
    await this.simulateNetworkDelay(100, 180);
    const item = this.menuItems.find(i => i.item_id === itemId);
    if (item) {
      item.isAvailable = isAvailable;
      saveStorage(STORAGE_KEYS.MENU_ITEMS, this.menuItems);
      this.addTrace({
        source_service: 'API-GATEWAY:8080',
        target_service: 'RESTAURANT-SERVICE:8082',
        endpoint: `/api/restaurants/menu/${itemId}/availability`,
        method: 'PUT',
        status_code: 200,
        latency_ms: 45,
        feign_client_used: false,
        load_balancer: 'RoundRobin',
        payload_summary: `Toggled availability of "${item.name}" -> ${isAvailable ? 'IN_STOCK' : 'SOLD_OUT'}`
      });
      return { ...item };
    }
    return null;
  }

  public static async saveMenuItem(item: MenuItem): Promise<MenuItem> {
    if (BACKEND_ENABLED) {
      return backendRequest<MenuItem>('/restaurants/menu', {
        method: 'PUT',
        body: JSON.stringify(item),
      });
    }
    await this.simulateNetworkDelay(120, 220);
    const existingIndex = this.menuItems.findIndex(i => i.item_id === item.item_id);
    if (existingIndex >= 0) {
      this.menuItems[existingIndex] = { ...item };
    } else {
      this.menuItems.unshift({ ...item });
    }
    saveStorage(STORAGE_KEYS.MENU_ITEMS, this.menuItems);
    this.addTrace({
      source_service: 'API-GATEWAY:8080',
      target_service: 'RESTAURANT-SERVICE:8082',
      endpoint: `/api/restaurants/menu`,
      method: existingIndex >= 0 ? 'PUT' : 'POST',
      status_code: existingIndex >= 0 ? 200 : 201,
      latency_ms: 60,
      feign_client_used: false,
      load_balancer: 'RoundRobin',
      payload_summary: `Saved dish "${item.name}" ($${item.price.toFixed(2)})`
    });
    return item;
  }

  public static async deleteMenuItem(itemId: string): Promise<boolean> {
    if (BACKEND_ENABLED) {
      await backendRequest<void>(`/restaurants/menu/${itemId}`, { method: 'DELETE' });
      return true;
    }
    await this.simulateNetworkDelay(100, 150);
    this.menuItems = this.menuItems.filter(i => i.item_id !== itemId);
    saveStorage(STORAGE_KEYS.MENU_ITEMS, this.menuItems);
    return true;
  }

  // --- ORDER SERVICE & INTER-SERVICE PAYMENT ORCHESTRATION ---
  public static async getOrders(userId?: string, restaurantId?: string): Promise<Order[]> {
    if (BACKEND_ENABLED) {
      const query = new URLSearchParams();
      if (userId) query.set('userId', userId);
      if (restaurantId) query.set('restaurantId', restaurantId);
      const suffix = query.size ? `?${query.toString()}` : '';
      return backendRequest<Order[]>(`/orders${suffix}`);
    }
    await this.simulateNetworkDelay(100, 200);
    let result = [...this.orders];
    if (userId) {
      result = result.filter(o => o.user_id === userId);
    }
    if (restaurantId) {
      result = result.filter(o => o.restaurant_id === restaurantId);
    }
    return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  /**
   * Orchestrates the Order Creation & Payment Transaction:
   * 1. Customer submits order to API Gateway
   * 2. API Gateway validates JWT and routes to Order Service
   * 3. Order Service initiates synchronous Feign client call to Payment Service
   * 4. Payment Service confirms authorization
   * 5. Order Service saves order with PLACED status and returns to client
   */
  public static async placeOrderAndPay(params: {
    userId: string;
    userName: string;
    restaurantId: string;
    restaurantName: string;
    items: OrderItem[];
    subtotal: number;
    surgeMultiplier: number;
    surgeFee: number;
    deliveryFee: number;
    tax: number;
    promoCode?: string;
    discountAmount?: number;
    totalAmount: number;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
  }): Promise<{ order: Order; payment: Payment }> {
    if (BACKEND_ENABLED) {
      return backendRequest<{ order: Order; payment: Payment }>('/orders', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    }
    await this.simulateNetworkDelay(300, 500);

    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentId = `PAY-${Math.floor(10000 + Math.random() * 90000)}`;

    // Resilience4j & Chaos check for PAYMENT-SERVICE
    const paymentBreaker = this.circuitBreakers.find(cb => cb.service === 'PAYMENT-SERVICE');
    const paymentChaos = this.chaosConfigs.find(c => c.service === 'PAYMENT-SERVICE' && c.enabled);

    if (paymentChaos && paymentChaos.faultType === 'LATENCY' && paymentChaos.latencyMs > 0) {
      await this.simulateNetworkDelay(paymentChaos.latencyMs, paymentChaos.latencyMs + 200);
    }

    if (paymentBreaker?.state === 'OPEN' || (paymentChaos && (paymentChaos.faultType === 'ERROR_500' || paymentChaos.faultType === 'SERVICE_UNAVAILABLE'))) {
      this.addTrace({
        source_service: 'ORDER-SERVICE:8083',
        target_service: 'PAYMENT-SERVICE:8084',
        endpoint: '/api/payments/process',
        method: 'POST',
        status_code: 503,
        latency_ms: 380,
        feign_client_used: true,
        load_balancer: 'WeightedResponseTime',
        payload_summary: `[Resilience4j CircuitBreaker TRIP] PAYMENT-SERVICE responded 503 Service Unavailable (Fallback activated)`
      });

      this.updateCircuitBreakerState('PAYMENT-SERVICE', 'OPEN');

      this.publishKafkaEvent({
        topic: 'payment.events',
        partition: 0,
        key: orderId,
        eventType: 'PaymentDeclinedEvent',
        payload: {
          orderId,
          reason: 'Resilience4j CircuitBreaker OPEN: Fault injected / threshold exceeded',
          amount: params.totalAmount,
          attemptedMethod: params.paymentMethod
        },
        producerService: 'quickbite-payment-service'
      });

      throw new Error(`Payment processing failed: Resilience4j Circuit Breaker for [PAYMENT-SERVICE] is OPEN. Fallback triggered: payment rejected for retry.`);
    }

    // 1. Gateway -> Order Service trace
    this.addTrace({
      source_service: 'API-GATEWAY:8080',
      target_service: 'ORDER-SERVICE:8083',
      endpoint: '/api/orders',
      method: 'POST',
      status_code: 201,
      latency_ms: 72,
      feign_client_used: false,
      load_balancer: 'RoundRobin',
      payload_summary: `Dispatching order ${orderId} total $${params.totalAmount.toFixed(2)}${params.promoCode ? ` [Promo: ${params.promoCode} (-$${params.discountAmount?.toFixed(2)})]` : ''}`
    });

    // 2. Order Service -> Payment Service Inter-Service Feign Call
    await this.simulateNetworkDelay(200, 350);
    const paymentRef = `TXN-EUREKA-${paymentId}-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNo = `INV-${new Date().getFullYear()}-${orderId.replace('ORD-', '')}`;
    
    let gatewayDescription = '200 OK - Authorized by Payment Service via Eureka Registry';
    if (params.paymentMethod === 'APPLE_GOOGLE_PAY') {
      gatewayDescription = '200 OK - Express Biometric Token Verified via Gateway';
    } else if (params.paymentMethod === 'UPI') {
      gatewayDescription = '200 OK - Instant VPA Settlement Confirmed via NPCI Switch';
    } else if (params.paymentMethod === 'NET_BANKING') {
      gatewayDescription = '200 OK - Direct Core-Banking Wire Authorized';
    } else if (params.paymentMethod === 'BNPL_POSTPAID') {
      gatewayDescription = '200 OK - Klarna Postpaid 30-Day Credit Approved';
    } else if (params.paymentMethod === 'CRYPTO_PAY') {
      gatewayDescription = '200 OK - USDC Instant Blockchain Settlement Confirmed';
    }

    const payment: Payment = {
      payment_id: paymentId,
      order_id: orderId,
      amount: params.totalAmount,
      payment_status: 'SUCCESS',
      payment_method: params.paymentMethod,
      transaction_ref: paymentRef,
      timestamp: new Date().toISOString(),
      gateway_response: gatewayDescription,
      fraud_score: 0.02,
      bank_reference: `REF-${Math.floor(10000000 + Math.random() * 90000000)}`
    };

    this.addTrace({
      source_service: 'ORDER-SERVICE:8083',
      target_service: 'PAYMENT-SERVICE:8084',
      endpoint: '/api/payments/process',
      method: 'POST',
      status_code: 200,
      latency_ms: 115,
      feign_client_used: true,
      load_balancer: 'WeightedResponseTime',
      payload_summary: `Feign client settlement for ${orderId}: $${params.totalAmount.toFixed(2)} (${params.paymentMethod})`
    });

    const couriers = [
      { name: 'Mateo Rossi', phone: '+1 (555) 234-9812', vehicle: 'Eco-Scooter #19', rating: 4.92, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80', license_plate: 'QB-ECO-19', current_progress: 10, lat: 40.7135, lng: -74.0040, current_speed_kmh: 32, distance_remaining_km: 2.6 },
      { name: 'Maya Lin', phone: '+1 (555) 678-3190', vehicle: 'Aero E-Bike #07', rating: 4.96, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80', license_plate: 'QB-BIK-07', current_progress: 12, lat: 40.7142, lng: -74.0055, current_speed_kmh: 26, distance_remaining_km: 2.2 },
      { name: 'Liam Davies', phone: '+1 (555) 431-8820', vehicle: 'Civic Hybrid #82', rating: 4.88, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80', license_plate: 'QB-HYB-82', current_progress: 15, lat: 40.7150, lng: -74.0020, current_speed_kmh: 44, distance_remaining_km: 3.1 }
    ];
    const assignedCourier = couriers[Math.floor(Math.random() * couriers.length)];

    // 3. Assemble and save Order
    const newOrder: Order = {
      order_id: orderId,
      user_id: params.userId,
      user_name: params.userName,
      restaurant_id: params.restaurantId,
      restaurant_name: params.restaurantName,
      items: params.items,
      subtotal: params.subtotal,
      surge_multiplier: params.surgeMultiplier,
      surge_fee: params.surgeFee,
      delivery_fee: params.deliveryFee,
      tax: params.tax,
      promo_code: params.promoCode,
      discount_amount: params.discountAmount,
      total_amount: params.totalAmount,
      status: 'PLACED',
      delivery_address: params.deliveryAddress,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      estimated_delivery_time: '25-35 min',
      payment_id: paymentId,
      payment_status: 'SUCCESS',
      payment_method: params.paymentMethod,
      invoice_no: invoiceNo,
      courier: assignedCourier
    };

    this.orders.unshift(newOrder);
    this.payments.unshift(payment);

    saveStorage(STORAGE_KEYS.ORDERS, this.orders);
    saveStorage(STORAGE_KEYS.PAYMENTS, this.payments);

    // Kafka domain event stream publishing
    this.publishKafkaEvent({
      topic: 'order.events',
      partition: 1,
      key: orderId,
      eventType: 'OrderCreatedEvent',
      payload: {
        orderId,
        customerId: params.userId,
        restaurantId: params.restaurantId,
        itemCount: params.items.length,
        totalAmount: params.totalAmount,
        promoCode: params.promoCode || 'NONE'
      },
      producerService: 'quickbite-order-service'
    });

    this.publishKafkaEvent({
      topic: 'payment.events',
      partition: 0,
      key: orderId,
      eventType: 'PaymentAuthorizedEvent',
      payload: {
        paymentId,
        orderId,
        amount: params.totalAmount,
        method: params.paymentMethod,
        ref: paymentRef
      },
      producerService: 'quickbite-payment-service'
    });

    // Create Dispatch Offer for Delivery Partners
    const newOffer: DeliveryOffer = {
      offerId: `ofr-${Date.now().toString(36)}`,
      orderId,
      restaurantId: params.restaurantId,
      restaurantName: params.restaurantName,
      pickupAddress: this.restaurants.find(r => r.restaurant_id === params.restaurantId)?.location || 'Downtown Sector 4',
      deliveryAddress: params.deliveryAddress,
      customerName: params.userName,
      totalItems: params.items.length,
      baseEarnings: 4.50,
      surgeBonus: params.surgeMultiplier > 1 ? Number((params.surgeFee * 0.6).toFixed(2)) : 0,
      tipAmount: 3.50,
      totalPayout: Number((8.00 + (params.surgeMultiplier > 1 ? params.surgeFee * 0.6 : 0)).toFixed(2)),
      distanceKm: Number((2.0 + Math.random() * 2.5).toFixed(1)),
      estimatedMinutes: 20,
      expiresAt: Date.now() + 35000
    };
    this.deliveryOffers.unshift(newOffer);
    saveStorage(STORAGE_KEYS.DELIVERY_OFFERS, this.deliveryOffers);

    // Push Real-time WebSocket Notification
    WebSocketNotificationService.broadcastNotification({
      category: 'ORDER',
      title: `Order Created #${orderId}`,
      message: `${params.userName} placed order with ${params.restaurantName} ($${params.totalAmount.toFixed(2)})`,
      severity: 'SUCCESS',
      actionLink: { view: 'RESTAURANT', label: 'View in Kitchen' }
    });

    // Update Platform Business Analytics
    this.businessAnalytics.gmv = Number((this.businessAnalytics.gmv + params.totalAmount).toFixed(2));
    const commission = Number((params.totalAmount * (this.businessAnalytics.platformCommissionRate / 100)).toFixed(2));
    this.businessAnalytics.netRevenue = Number((this.businessAnalytics.netRevenue + commission).toFixed(2));
    this.businessAnalytics.totalOrders += 1;
    this.businessAnalytics.activeOrders += 1;
    saveStorage(STORAGE_KEYS.BUSINESS_ANALYTICS, this.businessAnalytics);

    return { order: newOrder, payment };
  }

  // --- TRAFFIC SURGE LOAD GENERATOR ---
  public static async simulateBurstTraffic(count: number = 250): Promise<void> {
    const endpoints = [
      { ep: '/api/restaurants/menu', src: 'API-GATEWAY:8080', tgt: 'RESTAURANT-SERVICE:8082', feign: false },
      { ep: '/api/orders', src: 'API-GATEWAY:8080', tgt: 'ORDER-SERVICE:8083', feign: false },
      { ep: '/api/payments/charge', src: 'ORDER-SERVICE:8083', tgt: 'PAYMENT-SERVICE:8084', feign: true },
      { ep: '/api/auth/validate', src: 'API-GATEWAY:8080', tgt: 'AUTH-SERVICE:8081', feign: false }
    ];

    for (let i = 0; i < Math.min(count, 5); i++) {
      const ep = endpoints[i % endpoints.length];
      this.addTrace({
        source_service: ep.src,
        target_service: ep.tgt,
        endpoint: ep.ep,
        method: 'POST',
        status_code: 200,
        latency_ms: Math.floor(25 + Math.random() * 60),
        feign_client_used: ep.feign,
        load_balancer: 'RoundRobin',
        payload_summary: `Peak dining load batch test (#${i + 1} of ${count} requests)`
      });
    }
  }

  // --- RESTAURANT OPERATOR ORDER ACTIONS (Accept / Reject / Advance status) ---
  public static async updateOrderStatus(
    orderId: string, 
    status: OrderStatus, 
    rejectionReason?: string
  ): Promise<Order | null> {
    if (BACKEND_ENABLED) {
      return backendRequest<Order>(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, rejectionReason }),
      });
    }
    await this.simulateNetworkDelay(120, 250);
    const order = this.orders.find(o => o.order_id === orderId);
    if (order) {
      order.status = status;
      order.updated_at = new Date().toISOString();
      if (rejectionReason) {
        order.rejection_reason = rejectionReason;
      }
      saveStorage(STORAGE_KEYS.ORDERS, this.orders);

      this.addTrace({
        source_service: 'API-GATEWAY:8080',
        target_service: 'ORDER-SERVICE:8083',
        endpoint: `/api/orders/${orderId}/status`,
        method: 'PUT',
        status_code: 200,
        latency_ms: 48,
        feign_client_used: false,
        load_balancer: 'RoundRobin',
        payload_summary: `State transitioned to ${status} ${rejectionReason ? `(Reason: ${rejectionReason})` : ''}`
      });

      // Publish corresponding Kafka Domain Event
      if (status === 'ACCEPTED') {
        this.publishKafkaEvent({
          topic: 'restaurant.kitchen',
          partition: 2,
          key: order.restaurant_id,
          eventType: 'KitchenAcceptedEvent',
          payload: { orderId, restaurantId: order.restaurant_id, status: 'ACCEPTED' },
          producerService: 'quickbite-restaurant-service'
        });
      } else if (status === 'READY_FOR_PICKUP') {
        this.publishKafkaEvent({
          topic: 'restaurant.kitchen',
          partition: 2,
          key: order.restaurant_id,
          eventType: 'FoodReadyEvent',
          payload: { orderId, courierAssigned: order.courier?.name || 'Pending' },
          producerService: 'quickbite-restaurant-service'
        });
      } else if (status === 'OUT_FOR_DELIVERY') {
        this.publishKafkaEvent({
          topic: 'courier.telemetry',
          partition: 3,
          key: order.courier?.license_plate || orderId,
          eventType: 'CourierDispatchedEvent',
          payload: { orderId, courier: order.courier?.name, eta: order.estimated_delivery_time },
          producerService: 'quickbite-courier-service'
        });
      } else if (status === 'DELIVERED') {
        this.publishKafkaEvent({
          topic: 'order.events',
          partition: 1,
          key: orderId,
          eventType: 'DeliveryCompletedEvent',
          payload: { orderId, customerName: order.user_name, deliveredAt: new Date().toISOString() },
          producerService: 'quickbite-order-service'
        });
      }

      // If rejected, trigger payment refund trace
      if (status === 'REJECTED') {
        const payment = this.payments.find(p => p.order_id === orderId);
        if (payment) {
          payment.payment_status = 'FAILED';
          payment.gateway_response = `Refunded automatically due to restaurant rejection: ${rejectionReason || 'Unavailable'}`;
          saveStorage(STORAGE_KEYS.PAYMENTS, this.payments);

          this.addTrace({
            source_service: 'ORDER-SERVICE:8083',
            target_service: 'PAYMENT-SERVICE:8084',
            endpoint: `/api/payments/${payment.payment_id}/refund`,
            method: 'POST',
            status_code: 200,
            latency_ms: 88,
            feign_client_used: true,
            load_balancer: 'RoundRobin',
            payload_summary: `Refund initiated for ${orderId}: $${order.total_amount.toFixed(2)} returned to ${payment.payment_method}`
          });
        }
      }

      return { ...order };
    }
    return null;
  }

  // --- MICROSERVICES & EUREKA HEALTH ---
  public static getEurekaInstances(): ServiceInstance[] {
    const surge = this.isSurgeActive();
    return INITIAL_MICROSERVICES.map(svc => {
      let load = svc.load_percentage;
      let rps = svc.requests_per_sec;
      if (surge) {
        load = Math.min(96, Math.floor(load * 1.85));
        rps = Math.floor(rps * 2.4);
      }
      return {
        ...svc,
        load_percentage: load,
        requests_per_sec: rps
      };
    });
  }

  // --- PROMO CODE VALIDATION ---
  public static getPromoCodes(): PromoCode[] {
    return loadStorage(STORAGE_KEYS.PROMOS, this.promos);
  }

  public static validatePromoCode(code: string, subtotal: number): { valid: boolean; promo?: PromoCode; discount: number; message: string } {
    const cleanCode = code.trim().toUpperCase();
    const promo = this.promos.find(p => p.code.toUpperCase() === cleanCode);
    if (!promo) {
      return { valid: false, discount: 0, message: `Promo code "${cleanCode}" is invalid or expired.` };
    }
    if (subtotal < promo.minOrder) {
      return { valid: false, discount: 0, message: `Minimum order amount of $${promo.minOrder.toFixed(2)} required for ${promo.code}.` };
    }

    let discount = 0;
    if (promo.discountType === 'PERCENTAGE') {
      discount = (subtotal * promo.discountValue) / 100;
      if (promo.maxDiscount) {
        discount = Math.min(discount, promo.maxDiscount);
      }
    } else if (promo.discountType === 'FIXED') {
      discount = Math.min(promo.discountValue, subtotal);
    } else if (promo.discountType === 'FREE_DELIVERY') {
      discount = 0;
    } else if (promo.discountType === 'NO_SURGE') {
      discount = 0;
    }

    return { valid: true, promo, discount: Number(discount.toFixed(2)), message: `Promo ${promo.code} applied! ${promo.description}` };
  }

  // --- RESILIENCE4J CIRCUIT BREAKERS ---
  public static getCircuitBreakers(): CircuitBreakerMetrics[] {
    return loadStorage(STORAGE_KEYS.CIRCUIT_BREAKERS, this.circuitBreakers);
  }

  public static updateCircuitBreakerState(service: string, state: CircuitBreakerState): CircuitBreakerMetrics[] {
    this.circuitBreakers = this.circuitBreakers.map(cb => {
      if (cb.service === service) {
        return {
          ...cb,
          state,
          lastStateChange: `Manual override: ${state} at ${new Date().toLocaleTimeString()}`,
          fallbackTriggeredCount: state === 'OPEN' ? cb.fallbackTriggeredCount + 1 : cb.fallbackTriggeredCount
        };
      }
      return cb;
    });
    saveStorage(STORAGE_KEYS.CIRCUIT_BREAKERS, this.circuitBreakers);
    return [...this.circuitBreakers];
  }

  public static resetCircuitBreaker(service: string): CircuitBreakerMetrics[] {
    this.circuitBreakers = this.circuitBreakers.map(cb => {
      if (cb.service === service) {
        return {
          ...cb,
          state: 'CLOSED',
          failureRate: 0.5,
          failedCalls: 0,
          slowCallRate: 0.2,
          lastStateChange: `Reset to CLOSED at ${new Date().toLocaleTimeString()}`
        };
      }
      return cb;
    });
    saveStorage(STORAGE_KEYS.CIRCUIT_BREAKERS, this.circuitBreakers);
    return [...this.circuitBreakers];
  }

  // --- CHAOS MONKEY / FAULT INJECTION ---
  public static getChaosConfigs(): ChaosConfig[] {
    return loadStorage(STORAGE_KEYS.CHAOS_CONFIGS, this.chaosConfigs);
  }

  public static updateChaosConfig(config: ChaosConfig): ChaosConfig[] {
    this.chaosConfigs = this.chaosConfigs.map(c => c.service === config.service ? config : c);
    saveStorage(STORAGE_KEYS.CHAOS_CONFIGS, this.chaosConfigs);
    return [...this.chaosConfigs];
  }

  // --- KAFKA EVENT STREAMING ---
  public static getKafkaEvents(): KafkaDomainEvent[] {
    return loadStorage(STORAGE_KEYS.KAFKA_EVENTS, this.kafkaEvents);
  }

  public static publishKafkaEvent(event: Omit<KafkaDomainEvent, 'eventId' | 'offset' | 'timestamp'>): KafkaDomainEvent {
    const fullEvent: KafkaDomainEvent = {
      eventId: `evt-kfk-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`,
      offset: this.kafkaEvents.length + 1045,
      timestamp: new Date().toISOString(),
      ...event
    };
    this.kafkaEvents.unshift(fullEvent);
    if (this.kafkaEvents.length > 50) {
      this.kafkaEvents = this.kafkaEvents.slice(0, 50);
    }
    saveStorage(STORAGE_KEYS.KAFKA_EVENTS, this.kafkaEvents);
    return fullEvent;
  }

  // --- DELIVERY PARTNER & COURIER DISPATCH ---
  public static getRiderProfile(): RiderProfile {
    return { ...this.riderProfile };
  }

  public static updateRiderProfile(profile: Partial<RiderProfile>): RiderProfile {
    this.riderProfile = { ...this.riderProfile, ...profile };
    saveStorage(STORAGE_KEYS.RIDER_PROFILE, this.riderProfile);
    return { ...this.riderProfile };
  }

  public static getDeliveryOffers(): DeliveryOffer[] {
    const now = Date.now();
    this.deliveryOffers = this.deliveryOffers.filter(o => o.expiresAt > now);
    saveStorage(STORAGE_KEYS.DELIVERY_OFFERS, this.deliveryOffers);
    return [...this.deliveryOffers];
  }

  public static async acceptDeliveryOffer(offerId: string, riderName = 'Mateo Rossi'): Promise<DeliveryTask | null> {
    await this.simulateNetworkDelay(100, 200);
    const offer = this.deliveryOffers.find(o => o.offerId === offerId);
    if (!offer) return null;

    const order = this.orders.find(o => o.order_id === offer.orderId);
    if (!order) return null;

    // Remove from open offers
    this.deliveryOffers = this.deliveryOffers.filter(o => o.offerId !== offerId);
    saveStorage(STORAGE_KEYS.DELIVERY_OFFERS, this.deliveryOffers);

    // Update order courier assignment
    order.courier = {
      name: riderName,
      phone: '+1 (555) 234-9812',
      vehicle: 'Eco-Scooter (Vespa #19)',
      rating: 4.94,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      license_plate: 'QB-ECO-19',
      current_progress: 25,
      lat: 40.7135,
      lng: -74.0040,
      current_speed_kmh: 32,
      distance_remaining_km: offer.distanceKm
    };
    saveStorage(STORAGE_KEYS.ORDERS, this.orders);

    const task: DeliveryTask = {
      taskId: `tsk-${Date.now().toString(36)}`,
      orderId: offer.orderId,
      status: 'HEADING_TO_RESTAURANT',
      currentSpeedKmh: 32,
      distanceRemainingKm: offer.distanceKm,
      etaMinutes: offer.estimatedMinutes,
      verificationCode: `${Math.floor(1000 + Math.random() * 9000)}`,
      order
    };

    this.deliveryTasks.unshift(task);
    saveStorage(STORAGE_KEYS.DELIVERY_TASKS, this.deliveryTasks);

    // Notify Customer & Restaurant via WebSocket
    WebSocketNotificationService.broadcastNotification({
      category: 'DELIVERY',
      title: 'Courier Assigned to Order',
      message: `${riderName} accepted delivery for #${offer.orderId}. Heading to ${offer.restaurantName}.`,
      severity: 'INFO',
      actionLink: { view: 'CUSTOMER', label: 'Track Courier' }
    });

    // Kafka Domain Event
    this.publishKafkaEvent({
      topic: 'courier.telemetry',
      partition: 3,
      key: offer.orderId,
      eventType: 'CourierDispatchedEvent',
      payload: {
        orderId: offer.orderId,
        courier: riderName,
        status: 'HEADING_TO_RESTAURANT',
        etaMinutes: offer.estimatedMinutes
      },
      producerService: 'quickbite-courier-service'
    });

    return task;
  }

  public static async rejectDeliveryOffer(offerId: string): Promise<boolean> {
    this.deliveryOffers = this.deliveryOffers.filter(o => o.offerId !== offerId);
    saveStorage(STORAGE_KEYS.DELIVERY_OFFERS, this.deliveryOffers);
    return true;
  }

  public static getActiveDeliveryTasks(): DeliveryTask[] {
    return [...this.deliveryTasks];
  }

  public static async updateDeliveryTaskStatus(
    taskId: string, 
    status: DeliveryStatus,
    currentSpeed?: number,
    distanceKm?: number
  ): Promise<DeliveryTask | null> {
    await this.simulateNetworkDelay(120, 200);
    const task = this.deliveryTasks.find(t => t.taskId === taskId);
    if (!task) return null;

    task.status = status;
    if (currentSpeed !== undefined) task.currentSpeedKmh = currentSpeed;
    if (distanceKm !== undefined) task.distanceRemainingKm = distanceKm;

    const order = this.orders.find(o => o.order_id === task.orderId);
    if (order) {
      if (status === 'PICKED_UP') {
        order.status = 'READY_FOR_PICKUP';
      } else if (status === 'EN_ROUTE_TO_CUSTOMER') {
        order.status = 'OUT_FOR_DELIVERY';
      } else if (status === 'DELIVERED') {
        order.status = 'DELIVERED';
        task.deliveredTime = new Date().toISOString();
        
        // Update rider metrics
        this.riderProfile.completedToday += 1;
        this.riderProfile.earningsToday = Number((this.riderProfile.earningsToday + 10.25).toFixed(2));
        this.riderProfile.totalDistanceKm = Number((this.riderProfile.totalDistanceKm + (task.distanceRemainingKm || 2.5)).toFixed(1));
        saveStorage(STORAGE_KEYS.RIDER_PROFILE, this.riderProfile);

        // Update analytics
        this.businessAnalytics.completedOrders += 1;
        this.businessAnalytics.activeOrders = Math.max(0, this.businessAnalytics.activeOrders - 1);
        saveStorage(STORAGE_KEYS.BUSINESS_ANALYTICS, this.businessAnalytics);
      }

      if (order.courier) {
        order.courier.current_speed_kmh = task.currentSpeedKmh;
        order.courier.distance_remaining_km = task.distanceRemainingKm;
      }
      saveStorage(STORAGE_KEYS.ORDERS, this.orders);
    }

    saveStorage(STORAGE_KEYS.DELIVERY_TASKS, this.deliveryTasks);

    // WebSocket Notification
    const labelMap: Record<DeliveryStatus, string> = {
      OFFER_PENDING: 'New Delivery Offer',
      HEADING_TO_RESTAURANT: 'Courier Heading to Kitchen',
      ARRIVED_AT_RESTAURANT: 'Courier Arrived at Restaurant',
      PICKED_UP: 'Order Picked Up by Courier',
      EN_ROUTE_TO_CUSTOMER: 'Out for Delivery: En Route to Customer',
      ARRIVED_AT_CUSTOMER: 'Courier Arrived at Dropoff Address',
      DELIVERED: 'Order Successfully Delivered!',
      REJECTED: 'Delivery Cancelled'
    };

    WebSocketNotificationService.broadcastNotification({
      category: 'DELIVERY',
      title: labelMap[status] || status,
      message: `Order #${task.orderId} status updated: ${labelMap[status]}.`,
      severity: status === 'DELIVERED' ? 'SUCCESS' : 'INFO',
      actionLink: { view: 'CUSTOMER', label: 'View Order' }
    });

    // Kafka domain event
    this.publishKafkaEvent({
      topic: 'courier.telemetry',
      partition: 3,
      key: task.orderId,
      eventType: status === 'DELIVERED' ? 'DeliveryCompletedEvent' : 'CourierGpsPingEvent',
      payload: {
        taskId,
        orderId: task.orderId,
        status,
        speedKmh: task.currentSpeedKmh,
        distanceRemainingKm: task.distanceRemainingKm
      },
      producerService: 'quickbite-courier-service'
    });

    return { ...task };
  }

  // --- BUSINESS ANALYTICS & GOVERNANCE ---
  public static getBusinessAnalytics(): BusinessAnalytics {
    // Dynamic recalculation based on actual active orders
    const totalOrders = this.orders.length;
    const completed = this.orders.filter(o => o.status === 'DELIVERED').length;
    const rejected = this.orders.filter(o => o.status === 'REJECTED').length;
    const active = totalOrders - completed - rejected;
    const totalRevenue = this.orders.reduce((acc, o) => acc + (o.total_amount || 0), 0);
    const surgeEarnings = this.orders.reduce((acc, o) => acc + (o.surge_fee || 0), 0);
    const aov = totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 34.25;

    return {
      ...this.businessAnalytics,
      gmv: Number(totalRevenue.toFixed(2)),
      netRevenue: Number((totalRevenue * (this.businessAnalytics.platformCommissionRate / 100) + surgeEarnings * 0.5).toFixed(2)),
      totalOrders,
      completedOrders: completed,
      rejectedOrders: rejected,
      activeOrders: active,
      aov,
      surgeEarnings: Number(surgeEarnings.toFixed(2))
    };
  }

  public static updateCommissionRate(rate: number): number {
    this.businessAnalytics.platformCommissionRate = rate;
    saveStorage(STORAGE_KEYS.BUSINESS_ANALYTICS, this.businessAnalytics);
    return rate;
  }

  public static async generateSyntheticRushOrders(count = 5): Promise<void> {
    await this.simulateNetworkDelay(300, 600);
    const restaurants = this.restaurants;
    const items = this.menuItems;

    for (let i = 0; i < count; i++) {
      const rest = restaurants[Math.floor(Math.random() * restaurants.length)];
      const restItems = items.filter(it => it.restaurant_id === rest.restaurant_id);
      const chosen = restItems.slice(0, 2);
      const subtotal = chosen.reduce((sum, item) => sum + item.price, 0);
      const isSurge = this.isSurgeActive();
      const mult = isSurge ? this.getSurgeMultiplier() : 1.0;
      const surgeFee = isSurge ? Number((subtotal * 0.35).toFixed(2)) : 0;
      const deliveryFee = rest.delivery_fee;
      const tax = Number((subtotal * 0.08).toFixed(2));
      const totalAmount = Number((subtotal + surgeFee + deliveryFee + tax).toFixed(2));

      await this.placeOrderAndPay({
        userId: `usr-synthetic-${Math.floor(Math.random() * 1000)}`,
        userName: ['Emma Watson', 'Liam Hemsworth', 'Noah Smith', 'Olivia Brown', 'Ethan Clark'][i % 5],
        restaurantId: rest.restaurant_id,
        restaurantName: rest.name,
        items: chosen.map(item => ({
          item_id: item.item_id,
          name: item.name,
          price: item.price,
          quantity: 1
        })),
        subtotal,
        surgeMultiplier: mult,
        surgeFee,
        deliveryFee,
        tax,
        totalAmount,
        deliveryAddress: `${100 + i * 14} Broadway Ave, Apt ${i + 1}A`,
        paymentMethod: ['CREDIT_CARD', 'UPI', 'QUICK_WALLET', 'APPLE_GOOGLE_PAY'][i % 4] as PaymentMethod
      });
    }
  }

  // --- SERVICE HEALTH & ACTUATOR TELEMETRY ---
  public static getServiceHealth(): ServiceHealthMetrics[] {
    const surge = this.isSurgeActive();
    // Simulate real-time subtle fluctuations in CPU sparklines and thread pool
    this.serviceHealth = this.serviceHealth.map(svc => {
      let baseCpu = svc.cpu_percent;
      if (surge) {
        baseCpu = Math.min(94, Math.floor(baseCpu * 1.5 + Math.random() * 10));
      } else {
        baseCpu = Math.max(8, Math.min(65, Math.floor(baseCpu + (Math.random() * 6 - 3))));
      }

      const history = [...svc.cpu_history.slice(1), baseCpu];
      const usedMem = Math.min(svc.memory_max_mb - 40, Math.floor(svc.memory_used_mb + (Math.random() * 12 - 6)));

      return {
        ...svc,
        cpu_percent: baseCpu,
        cpu_history: history,
        memory_used_mb: usedMem,
        active_threads: Math.min(svc.thread_pool_size, Math.floor(svc.active_threads + (Math.random() * 4 - 2))),
        p50_ms: surge ? Math.floor(svc.p50_ms * 1.4) : svc.p50_ms,
        p95_ms: surge ? Math.floor(svc.p95_ms * 1.6) : svc.p95_ms,
        p99_ms: surge ? Math.floor(svc.p99_ms * 1.8) : svc.p99_ms,
        status: baseCpu > 90 ? 'DEGRADED' : 'UP'
      };
    });

    saveStorage(STORAGE_KEYS.SERVICE_HEALTH, this.serviceHealth);
    return [...this.serviceHealth];
  }

  // --- DISTRIBUTED TRACING (OpenTelemetry / Jaeger Spans) ---
  public static getDistributedTraceDetails(traceId: string): DistributedTraceSpan[] {
    const trace = this.traces.find(t => t.trace_id === traceId) || this.traces[0];
    const totalLatency = trace ? trace.latency_ms : 85;

    // Generate hierarchical spans breakdown
    const spans: DistributedTraceSpan[] = [
      {
        span_id: `spn-gw-${traceId.slice(-4)}`,
        trace_id: traceId,
        service_name: 'API-GATEWAY:8080',
        operation_name: 'HTTP POST /api/orders (JWT Filter & Route Match)',
        start_time_ms: 0,
        duration_ms: totalLatency,
        status: 'OK',
        http_method: 'POST',
        http_status: 200,
        span_kind: 'SERVER',
        tags: {
          'component': 'Spring-Cloud-Gateway',
          'http.url': 'http://localhost:8080/api/orders',
          'http.route': 'order-service-route',
          'jwt.subject': 'usr-c-001',
          'load_balancer.policy': 'RoundRobin'
        },
        b3_headers: {
          'X-B3-TraceId': traceId,
          'X-B3-SpanId': `spn-gw-${traceId.slice(-4)}`,
          'X-B3-Sampled': '1',
          'traceparent': `00-${traceId.toLowerCase().replace(/[^a-f0-9]/g, 'a').padEnd(32, '0')}-00f067aa0ba902b7-01`
        }
      },
      {
        span_id: `spn-auth-${traceId.slice(-4)}`,
        parent_span_id: `spn-gw-${traceId.slice(-4)}`,
        trace_id: traceId,
        service_name: 'AUTH-SERVICE:8081',
        operation_name: 'JwtTokenValidator.validateBearer()',
        start_time_ms: Math.floor(totalLatency * 0.05),
        duration_ms: Math.floor(totalLatency * 0.15),
        status: 'OK',
        http_method: 'POST',
        http_status: 200,
        span_kind: 'CLIENT',
        tags: {
          'component': 'Spring-Security-JWT',
          'security.claims.issuer': 'quickbite-auth-service',
          'security.role': 'CUSTOMER'
        }
      },
      {
        span_id: `spn-ord-${traceId.slice(-4)}`,
        parent_span_id: `spn-gw-${traceId.slice(-4)}`,
        trace_id: traceId,
        service_name: 'ORDER-SERVICE:8083',
        operation_name: 'OrderController.createOrderAndAuthorize()',
        start_time_ms: Math.floor(totalLatency * 0.22),
        duration_ms: Math.floor(totalLatency * 0.72),
        status: 'OK',
        http_method: 'POST',
        http_status: 201,
        span_kind: 'SERVER',
        tags: {
          'component': 'Order-Service-Engine',
          'order.entity.status': 'PLACED',
          'db.query': 'INSERT INTO orders (...) VALUES (...)',
          'resilience4j.circuit_breaker': 'CLOSED'
        }
      },
      {
        span_id: `spn-pay-${traceId.slice(-4)}`,
        parent_span_id: `spn-ord-${traceId.slice(-4)}`,
        trace_id: traceId,
        service_name: 'PAYMENT-SERVICE:8084',
        operation_name: 'OpenFeign: PaymentClient.processCharge()',
        start_time_ms: Math.floor(totalLatency * 0.35),
        duration_ms: Math.floor(totalLatency * 0.45),
        status: 'OK',
        http_method: 'POST',
        http_status: 200,
        span_kind: 'CLIENT',
        tags: {
          'feign.client': 'PaymentFeignClient',
          'eureka.target': 'PAYMENT-SERVICE',
          'payment.gateway': 'NPCI / Stripe Switch',
          'resilience4j.timeout_ms': 3000
        }
      },
      {
        span_id: `spn-kfk-${traceId.slice(-4)}`,
        parent_span_id: `spn-ord-${traceId.slice(-4)}`,
        trace_id: traceId,
        service_name: 'KAFKA-PRODUCER',
        operation_name: 'KafkaTemplate.send(topic="order.events", partition=1)',
        start_time_ms: Math.floor(totalLatency * 0.82),
        duration_ms: Math.floor(totalLatency * 0.12),
        status: 'OK',
        span_kind: 'PRODUCER',
        tags: {
          'messaging.system': 'kafka',
          'messaging.destination': 'order.events',
          'messaging.partition': 1,
          'kafka.ack': 'all'
        }
      }
    ];

    return spans;
  }

  // --- AI-POWERED RESTAURANT & MEAL RECOMMENDATIONS ---
  public static getAIRecommendations(dietary = 'ALL', maxPrice = 50, searchCraving = ''): AIRecommendation[] {
    let list = [...INITIAL_AI_RECOMMENDATIONS];

    if (dietary !== 'ALL') {
      list = list.filter(r => r.tags.some(t => t.toLowerCase() === dietary.toLowerCase()));
    }
    if (maxPrice) {
      list = list.filter(r => r.price <= maxPrice);
    }
    if (searchCraving.trim()) {
      const q = searchCraving.toLowerCase();
      list = list.filter(r => 
        r.dish_name.toLowerCase().includes(q) || 
        r.reason.toLowerCase().includes(q) ||
        r.restaurant_name.toLowerCase().includes(q)
      );
    }

    return list.length > 0 ? list : INITIAL_AI_RECOMMENDATIONS;
  }

  public static getAIMealBundles(): AIMealBundle[] {
    return [...INITIAL_AI_BUNDLES];
  }

  // --- REAL-TIME WEBSOCKET NOTIFICATIONS ---
  public static getNotifications(): WebSocketNotification[] {
    return loadStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_WEBSOCKET_NOTIFICATIONS);
  }

  public static markNotificationAsRead(id: string): WebSocketNotification[] {
    this.notifications = this.notifications.map(n => n.id === id ? { ...n, read: true } : n);
    saveStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    return [...this.notifications];
  }

  public static markAllNotificationsAsRead(): WebSocketNotification[] {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
    saveStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    return [...this.notifications];
  }

  public static clearNotifications(): WebSocketNotification[] {
    this.notifications = [];
    saveStorage(STORAGE_KEYS.NOTIFICATIONS, this.notifications);
    return [];
  }

  // Reset demo data helper
  public static resetDemoData(): void {
    localStorage.removeItem(STORAGE_KEYS.RESTAURANTS);
    localStorage.removeItem(STORAGE_KEYS.MENU_ITEMS);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.PAYMENTS);
    localStorage.removeItem(STORAGE_KEYS.TRACES);
    localStorage.removeItem(STORAGE_KEYS.SURGE_ENABLED);
    localStorage.removeItem(STORAGE_KEYS.PROMOS);
    localStorage.removeItem(STORAGE_KEYS.CIRCUIT_BREAKERS);
    localStorage.removeItem(STORAGE_KEYS.CHAOS_CONFIGS);
    localStorage.removeItem(STORAGE_KEYS.KAFKA_EVENTS);
    localStorage.removeItem(STORAGE_KEYS.RIDER_PROFILE);
    localStorage.removeItem(STORAGE_KEYS.DELIVERY_OFFERS);
    localStorage.removeItem(STORAGE_KEYS.DELIVERY_TASKS);
    localStorage.removeItem(STORAGE_KEYS.SERVICE_HEALTH);
    localStorage.removeItem(STORAGE_KEYS.BUSINESS_ANALYTICS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    this.restaurants = [...INITIAL_RESTAURANTS];
    this.menuItems = [...INITIAL_MENU_ITEMS];
    this.orders = [...INITIAL_ORDERS];
    this.payments = [...INITIAL_PAYMENTS];
    this.promos = [...INITIAL_PROMOS];
    this.circuitBreakers = [...INITIAL_CIRCUIT_BREAKERS];
    this.chaosConfigs = [...INITIAL_CHAOS_CONFIGS];
    this.kafkaEvents = [...INITIAL_KAFKA_EVENTS];
    this.riderProfile = { ...INITIAL_RIDER_PROFILE };
    this.deliveryOffers = [...INITIAL_DELIVERY_OFFERS];
    this.deliveryTasks = [];
    this.serviceHealth = [...INITIAL_SERVICE_HEALTH];
    this.businessAnalytics = { ...INITIAL_BUSINESS_ANALYTICS };
    this.notifications = [...INITIAL_WEBSOCKET_NOTIFICATIONS];
  }
}

