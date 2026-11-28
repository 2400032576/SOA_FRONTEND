package com.quickbite.order;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/orders")
public class OrderController {
    private final Map<String, Order> orders = new ConcurrentHashMap<>();
    private final PaymentClient paymentClient;

    public OrderController(PaymentClient paymentClient) {
        this.paymentClient = paymentClient;
    }

    @GetMapping
    public List<Order> getOrders(@RequestParam(required = false) String userId,
                                 @RequestParam(required = false) String restaurantId) {
        return orders.values().stream()
                .filter(order -> userId == null || userId.equals(order.userId()))
                .filter(order -> restaurantId == null || restaurantId.equals(order.restaurantId()))
                .sorted((left, right) -> right.createdAt().compareTo(left.createdAt())).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResult placeOrder(@RequestBody OrderRequest request) {
        if (request.items() == null || request.items().isEmpty() || request.totalAmount() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "An order must contain items and a positive total");
        }
        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        PaymentClient.PaymentResponse payment = paymentClient.process(
                new PaymentClient.PaymentRequest(orderId, request.totalAmount(), request.paymentMethod()));
        String now = Instant.now().toString();
        Order order = new Order(orderId, request.userId(), request.userName(), request.restaurantId(), request.restaurantName(),
                request.items(), request.subtotal(), request.surgeMultiplier(), request.surgeFee(), request.deliveryFee(),
                request.tax(), request.promoCode(), request.discountAmount(), request.totalAmount(), "PLACED", null,
                request.deliveryAddress(), now, now, "25-35 min", payment.paymentId(), payment.paymentStatus(),
                payment.paymentMethod(), "INV-" + now.substring(0, 4) + "-" + orderId.substring(4), null);
        orders.put(orderId, order);
        return new OrderResult(order, payment.toPayment());
    }

    @PutMapping("/{orderId}/status")
    public Order updateStatus(@PathVariable String orderId, @RequestBody StatusUpdate request) {
        Order current = orders.get(orderId);
        if (current == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        Order updated = new Order(current.orderId(), current.userId(), current.userName(), current.restaurantId(), current.restaurantName(),
                current.items(), current.subtotal(), current.surgeMultiplier(), current.surgeFee(), current.deliveryFee(),
                current.tax(), current.promoCode(), current.discountAmount(), current.totalAmount(), request.status(),
                request.rejectionReason(), current.deliveryAddress(), current.createdAt(), Instant.now().toString(),
                current.estimatedDeliveryTime(), current.paymentId(), current.paymentStatus(), current.paymentMethod(),
                current.invoiceNo(), current.courier());
        orders.put(orderId, updated);
        return updated;
    }

    public record OrderRequest(
            String userId, String userName, String restaurantId, String restaurantName,
            List<OrderItem> items, double subtotal, double surgeMultiplier, double surgeFee,
            double deliveryFee, double tax, String promoCode, Double discountAmount,
            double totalAmount, String deliveryAddress, String paymentMethod) {}

    public record OrderItem(
            @JsonProperty("cart_item_id") String cartItemId,
            @JsonProperty("item_id") String itemId,
            String name, double price, int quantity, String instructions,
            List<Map<String, Object>> customizations, String spiceLevel, String portionSize) {}

    public record Order(
            @JsonProperty("order_id") String orderId,
            @JsonProperty("user_id") String userId,
            @JsonProperty("user_name") String userName,
            @JsonProperty("restaurant_id") String restaurantId,
            @JsonProperty("restaurant_name") String restaurantName,
            List<OrderItem> items, double subtotal,
            @JsonProperty("surge_multiplier") double surgeMultiplier,
            @JsonProperty("surge_fee") double surgeFee,
            @JsonProperty("delivery_fee") double deliveryFee,
            double tax,
            @JsonProperty("promo_code") String promoCode,
            @JsonProperty("discount_amount") Double discountAmount,
            @JsonProperty("total_amount") double totalAmount,
            String status,
            @JsonProperty("rejection_reason") String rejectionReason,
            @JsonProperty("delivery_address") String deliveryAddress,
            @JsonProperty("created_at") String createdAt,
            @JsonProperty("updated_at") String updatedAt,
            @JsonProperty("estimated_delivery_time") String estimatedDeliveryTime,
            @JsonProperty("payment_id") String paymentId,
            @JsonProperty("payment_status") String paymentStatus,
            @JsonProperty("payment_method") String paymentMethod,
            @JsonProperty("invoice_no") String invoiceNo,
            Object courier) {}

    public record StatusUpdate(String status, String rejectionReason) {}
        public record OrderResult(Order order, PaymentClient.Payment payment) {}
}