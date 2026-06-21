package com.shopflow.payment.service;
import com.shopflow.common.events.*;
import com.shopflow.payment.model.Payment;
import com.shopflow.payment.repository.PaymentRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * CIRCUIT BREAKER wraps payment gateway calls.
 * If gateway fails >= 50% of requests in 10-call window:
 *   - Circuit OPENS for 30s
 *   - All calls routed to fallbackPayment()
 *   - After 30s: HALF-OPEN state, 3 trial calls allowed
 */
@Slf4j @Service @RequiredArgsConstructor @Transactional
public class PaymentService {
    private final PaymentRepository paymentRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    @KafkaListener(topics = KafkaTopics.INVENTORY_RESERVED, groupId = "payment-service-group")
    public void handleInventoryReserved(InventoryReservedEvent event) {
        log.info("Processing payment for order: {}", event.getOrderId());
        Payment payment = paymentRepository.save(Payment.builder()
                .orderId(event.getOrderId()).userId("system")
                .amount(BigDecimal.valueOf(0)).build()); // amount from order in production
        processPaymentWithCircuitBreaker(payment, event.getOrderId());
    }

    @CircuitBreaker(name = "payment-gateway", fallbackMethod = "fallbackPayment")
    public void processPaymentWithCircuitBreaker(Payment payment, String orderId) {
        boolean gatewaySuccess = callPaymentGateway(payment);
        if (gatewaySuccess) {
            payment.setStatus(Payment.PaymentStatus.SUCCESS);
            payment.setGatewayTransactionId("txn_" + System.currentTimeMillis());
            payment.setProcessedAt(LocalDateTime.now());
            paymentRepository.save(payment);
            kafkaTemplate.send(KafkaTopics.PAYMENT_PROCESSED, orderId,
                    PaymentProcessedEvent.success(orderId, payment.getUserId(), payment.getId(), payment.getAmount()));
            log.info("Payment SUCCESS for order: {}", orderId);
        } else {
            handleFailure(payment, orderId, "Gateway declined transaction");
        }
    }

    public void fallbackPayment(Payment payment, String orderId, Exception ex) {
        log.error("Circuit OPEN — payment gateway unavailable for order: {}", orderId);
        handleFailure(payment, orderId, "Payment gateway temporarily unavailable (circuit open)");
    }

    private void handleFailure(Payment payment, String orderId, String reason) {
        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setFailureReason(reason);
        payment.setProcessedAt(LocalDateTime.now());
        paymentRepository.save(payment);
        kafkaTemplate.send(KafkaTopics.PAYMENT_FAILED, orderId,
                PaymentProcessedEvent.failed(orderId, payment.getUserId(), reason));
        log.warn("Payment FAILED for order: {} — {}", orderId, reason);
    }

    private boolean callPaymentGateway(Payment payment) {
        // Replace with real Stripe/Razorpay call in production
        return Math.random() > 0.1; // 90% success simulation
    }
}
