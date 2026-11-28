package com.quickbite.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/payments")
public class PaymentController {
    private final Map<String, Payment> payments = new ConcurrentHashMap<>();

    @PostMapping("/process")
    public Payment process(@RequestBody PaymentRequest request) {
        if (request.amount() <= 0 || request.orderId() == null || request.paymentMethod() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid order, amount, and payment method are required");
        }
        String paymentId = "PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Payment payment = new Payment(paymentId, request.orderId(), request.amount(), "SUCCESS", request.paymentMethod(),
                "TXN-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase(), Instant.now().toString(),
                "200 OK - Authorized by Payment Service", 0.02, "REF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payments.put(paymentId, payment);
        return payment;
    }

    @GetMapping("/{paymentId}")
    public Payment getPayment(@PathVariable String paymentId) {
        Payment payment = payments.get(paymentId);
        if (payment == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found");
        return payment;
    }

    public record PaymentRequest(String orderId, double amount, String paymentMethod) {}
    public record Payment(
            @JsonProperty("payment_id") String paymentId,
            @JsonProperty("order_id") String orderId,
            double amount,
            @JsonProperty("payment_status") String paymentStatus,
            @JsonProperty("payment_method") String paymentMethod,
            @JsonProperty("transaction_ref") String transactionRef,
            String timestamp,
            @JsonProperty("gateway_response") String gatewayResponse,
            @JsonProperty("fraud_score") double fraudScore,
            @JsonProperty("bank_reference") String bankReference) {}
}