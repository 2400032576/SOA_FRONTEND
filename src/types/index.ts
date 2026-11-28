// Types for Demand-Driven Food Delivery & Order Orchestration System (QuickBite)

export type UserRole = 'CUSTOMER' | 'RESTAURANT_OPERATOR' | 'ADMIN' | 'DELIVERY_PARTNER';

export type AppView = 'CUSTOMER' | 'RESTAURANT' | 'DELIVERY' | 'ADMIN' | 'ARCHITECTURE';

export interface User {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
  restaurant_id?: string; // If operator, assigned restaurant
  token: string;
}

export interface DecodedJwt {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  restaurant_id?: string;
  iat: number;
  exp: number;
  iss: string;
}

export type DietaryTag = 'VEG' | 'VEGAN' | 'GLUTEN_FREE' | 'HALAL' | 'SPICY';

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
}

export interface CustomizationGroup {
  id: string;
  title: string;
  type: 'SINGLE' | 'MULTI';
  required?: boolean;
  options: CustomizationOption[];
}

export interface SelectedCustomization {
  groupId: string;
  groupTitle: string;
  optionId: string;
  optionName: string;
  price: number;
}

export interface MenuItem {
  item_id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  isAvailable: boolean; // Restaurant operators toggle this
  isPopular?: boolean;
  prepTimeMinutes: number;
  dietary?: DietaryTag[];
  calories?: number;
  badge?: string;
  customizationGroups?: CustomizationGroup[];
}

export interface Restaurant {
  restaurant_id: string;
  name: string;
  location: string;
  cuisine: string;
  rating: number;
  reviews_count: number;
  delivery_time: string;
  delivery_fee: number;
  image_url: string;
  banner_url: string;
  is_open: boolean;
  price_tier: '$' | '$$' | '$$$';
  surge_multiplier: number;
}

export interface OrderItem {
  cart_item_id?: string;
  item_id: string;
  name: string;
  price: number;
  quantity: number;
  instructions?: string;
  customizations?: SelectedCustomization[];
  spiceLevel?: 'Mild' | 'Medium' | 'Hot' | 'Extra Hot';
  portionSize?: 'Regular' | 'Large' | 'Combo';
}

export type OrderStatus =
  | 'PLACED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export interface CourierInfo {
  name: string;
  phone: string;
  vehicle: string;
  rating: number;
  avatar: string;
  license_plate: string;
  current_progress?: number; // 0 - 100 for GPS simulation
  lat?: number;
  lng?: number;
  current_speed_kmh?: number;
  distance_remaining_km?: number;
}

export interface PromoCode {
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED' | 'FREE_DELIVERY' | 'NO_SURGE';
  discountValue: number;
  minOrder: number;
  description: string;
  maxDiscount?: number;
}

export interface Order {
  order_id: string;
  user_id: string;
  user_name: string;
  restaurant_id: string;
  restaurant_name: string;
  items: OrderItem[];
  subtotal: number;
  surge_multiplier: number;
  surge_fee: number;
  delivery_fee: number;
  tax: number;
  promo_code?: string;
  discount_amount?: number;
  total_amount: number;
  status: OrderStatus;
  rejection_reason?: string;
  delivery_address: string;
  created_at: string;
  updated_at: string;
  estimated_delivery_time: string;
  payment_id?: string;
  payment_status?: PaymentStatus;
  payment_method?: PaymentMethod;
  invoice_no?: string;
  courier?: CourierInfo;
}

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';
export type PaymentMethod = 
  | 'CREDIT_CARD' 
  | 'DEBIT_CARD' 
  | 'UPI' 
  | 'QUICK_WALLET'
  | 'APPLE_GOOGLE_PAY'
  | 'NET_BANKING'
  | 'BNPL_POSTPAID'
  | 'CRYPTO_PAY';

export interface Payment {
  payment_id: string;
  order_id: string;
  amount: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  transaction_ref: string;
  timestamp: string;
  gateway_response: string;
  fraud_score?: number;
  bank_reference?: string;
}

// Microservices & SOA Telemetry Types
export interface ServiceInstance {
  service_name: 'EUREKA-SERVER' | 'API-GATEWAY' | 'AUTH-SERVICE' | 'RESTAURANT-SERVICE' | 'ORDER-SERVICE' | 'PAYMENT-SERVICE';
  instance_id: string;
  port: number;
  status: 'UP' | 'DOWN' | 'STARTING';
  ip_address: string;
  load_percentage: number;
  requests_per_sec: number;
  last_heartbeat: string;
}

export interface InterServiceTrace {
  trace_id: string;
  timestamp: string;
  source_service: string;
  target_service: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  status_code: number;
  latency_ms: number;
  feign_client_used: boolean;
  load_balancer: 'RoundRobin' | 'WeightedResponseTime';
  payload_summary: string;
}

// Resilience4j Circuit Breaker & Chaos Simulator Types
export type CircuitBreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerMetrics {
  service: string;
  state: CircuitBreakerState;
  failureRate: number;
  failureRateThreshold: number;
  slowCallRate: number;
  slowCallRateThreshold: number;
  bufferedCalls: number;
  failedCalls: number;
  permittedNumberOfCallsInHalfOpenState: number;
  waitDurationInOpenStateSec: number;
  lastStateChange: string;
  fallbackTriggeredCount: number;
}

export interface ChaosConfig {
  service: string;
  faultType: 'NONE' | 'LATENCY' | 'ERROR_500' | 'SERVICE_UNAVAILABLE';
  latencyMs: number;
  enabled: boolean;
}

// Kafka Event Streaming Architecture
export type KafkaTopic = 'order.events' | 'payment.events' | 'restaurant.kitchen' | 'courier.telemetry';

export interface KafkaDomainEvent {
  eventId: string;
  topic: KafkaTopic;
  partition: number;
  offset: number;
  key: string;
  timestamp: string;
  eventType: 
    | 'OrderCreatedEvent' 
    | 'PaymentAuthorizedEvent' 
    | 'PaymentDeclinedEvent'
    | 'KitchenAcceptedEvent' 
    | 'FoodReadyEvent' 
    | 'CourierDispatchedEvent' 
    | 'CourierGpsPingEvent'
    | 'DeliveryCompletedEvent';
  payload: Record<string, any>;
  producerService: string;
}

// Delivery Partner & Courier Dispatch Types
export type DeliveryStatus =
  | 'OFFER_PENDING'
  | 'HEADING_TO_RESTAURANT'
  | 'ARRIVED_AT_RESTAURANT'
  | 'PICKED_UP'
  | 'EN_ROUTE_TO_CUSTOMER'
  | 'ARRIVED_AT_CUSTOMER'
  | 'DELIVERED'
  | 'REJECTED';

export interface DeliveryOffer {
  offerId: string;
  orderId: string;
  restaurantId: string;
  restaurantName: string;
  pickupAddress: string;
  deliveryAddress: string;
  customerName: string;
  totalItems: number;
  baseEarnings: number;
  surgeBonus: number;
  tipAmount: number;
  totalPayout: number;
  distanceKm: number;
  estimatedMinutes: number;
  expiresAt: number; // Unix timestamp
}

export interface DeliveryTask {
  taskId: string;
  orderId: string;
  status: DeliveryStatus;
  currentSpeedKmh: number;
  distanceRemainingKm: number;
  etaMinutes: number;
  verificationCode: string;
  pickupTime?: string;
  deliveredTime?: string;
  customerNotes?: string;
  order: Order;
}

export interface RiderProfile {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  licensePlate: string;
  rating: number;
  avatar: string;
  isOnline: boolean;
  completedToday: number;
  earningsToday: number;
  totalDistanceKm: number;
  acceptanceRate: number;
}

// WebSocket Real-Time Notification Stream Types
export type WebSocketConnectionState = 'CONNECTED' | 'CONNECTING' | 'RECONNECTING' | 'DISCONNECTED';
export type NotificationCategory = 'ORDER' | 'KITCHEN' | 'DELIVERY' | 'SOA' | 'SYSTEM';

export interface WebSocketNotification {
  id: string;
  timestamp: string;
  category: NotificationCategory;
  title: string;
  message: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  read: boolean;
  metadata?: Record<string, any>;
  actionLink?: {
    view: AppView;
    label: string;
  };
}

// Service Health & Spring Boot Actuator Telemetry
export interface ServiceHealthMetrics {
  service_name: string;
  instance_id: string;
  port: number;
  status: 'UP' | 'DEGRADED' | 'DOWN';
  cpu_percent: number;
  cpu_history: number[];
  memory_used_mb: number;
  memory_max_mb: number;
  active_threads: number;
  thread_pool_size: number;
  queued_tasks: number;
  p50_ms: number;
  p95_ms: number;
  p99_ms: number;
  uptime: string;
  gc_pause_ms: number;
  actuator_endpoints: {
    health: string;
    metrics: string;
    env: string;
    info: string;
  };
}

// Distributed Tracing & OpenTelemetry Span Waterfall Types
export interface DistributedTraceSpan {
  span_id: string;
  parent_span_id?: string;
  trace_id: string;
  service_name: string;
  operation_name: string;
  start_time_ms: number;
  duration_ms: number;
  status: 'OK' | 'ERROR';
  http_method?: string;
  http_status?: number;
  span_kind: 'CLIENT' | 'SERVER' | 'PRODUCER' | 'CONSUMER';
  tags: Record<string, string | number | boolean>;
  b3_headers?: {
    'X-B3-TraceId': string;
    'X-B3-SpanId': string;
    'X-B3-Sampled': string;
    'traceparent': string;
  };
}

// Enterprise Business Analytics Types
export interface HourlyVolumePoint {
  hour: string;
  orders: number;
  revenue: number;
  surgeActive: boolean;
}

export interface RestaurantPerformanceMetric {
  id: string;
  name: string;
  orders: number;
  revenue: number;
  rating: number;
  commission: number;
  inStockRate: number;
  avgPrepTimeMin: number;
}

export interface CuisineStat {
  cuisine: string;
  orderCount: number;
  percentage: number;
  revenue: number;
}

export interface BusinessAnalytics {
  gmv: number;
  netRevenue: number;
  platformCommissionRate: number;
  totalOrders: number;
  completedOrders: number;
  rejectedOrders: number;
  activeOrders: number;
  aov: number;
  avgPrepTimeMin: number;
  avgDeliveryTimeMin: number;
  surgeEarnings: number;
  hourlyVolume: HourlyVolumePoint[];
  topRestaurants: RestaurantPerformanceMetric[];
  cuisineStats: CuisineStat[];
}

// AI-Powered Restaurant & Dish Recommendations
export interface AIRecommendation {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  dish_id: string;
  dish_name: string;
  price: number;
  imageUrl: string;
  matchScore: number; // e.g. 98%
  reason: string;
  tags: string[];
  calories?: number;
  prepTimeMin: number;
  surgeDiscountApplied?: boolean;
}

export interface AIMealBundle {
  bundleId: string;
  title: string;
  subtitle: string;
  restaurantId: string;
  restaurantName: string;
  items: MenuItem[];
  originalPrice: number;
  bundlePrice: number;
  discountPercent: number;
  matchReason: string;
  tag: string;
}


