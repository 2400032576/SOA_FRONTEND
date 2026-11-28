package com.quickbite.order;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "PAYMENT-SERVICE", path = "/payments")
public interface PaymentClient {
    @PostMapping("/process")
    PaymentResponse process(@RequestBody PaymentRequest request);

    record PaymentRequest(String orderId, double amount, String paymentMethod) {}
    record PaymentResponse(
            @JsonProperty("payment_id") String paymentId,
            @JsonProperty("order_id") String orderId,
            double amount,
            @JsonProperty("payment_status") String paymentStatus,
            @JsonProperty("payment_method") String paymentMethod,
            @JsonProperty("transaction_ref") String transactionRef,
            String timestamp,
            @JsonProperty("gateway_response") String gatewayResponse,
            @JsonProperty("fraud_score") Double fraudScore,
            @JsonProperty("bank_reference") String bankReference) {
        Payment toPayment() {
            return new Payment(paymentId, orderId, amount, paymentStatus, paymentMethod, transactionRef,
                timestamp, gatewayResponse, fraudScore, bankReference);
        }
        }

        record Payment(
            @JsonProperty("payment_id") String paymentId,
            @JsonProperty("order_id") String orderId,
            double amount,
            @JsonProperty("payment_status") String paymentStatus,
            @JsonProperty("payment_method") String paymentMethod,
            @JsonProperty("transaction_ref") String transactionRef,
            String timestamp,
            @JsonProperty("gateway_response") String gatewayResponse,
            @JsonProperty("fraud_score") Double fraudScore,
            @JsonProperty("bank_reference") String bankReference) {}
}