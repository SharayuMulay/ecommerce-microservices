package com.shopflow.notification.service;
import com.shopflow.common.events.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

/**
 * PURE EVENT-DRIVEN SERVICE: Zero REST endpoints.
 * All behaviour triggered by Kafka events — complete decoupling.
 * This is an excellent architectural talking point in interviews.
 */
@Slf4j @Service @RequiredArgsConstructor
public class NotificationEventListener {
    private final EmailService emailService;

    @KafkaListener(topics = KafkaTopics.USER_REGISTERED, groupId = "notification-service-group")
    public void onUserRegistered(UserRegisteredEvent event) {
        log.info("Sending welcome email to: {}", event.getEmail());
        emailService.sendWelcomeEmail(event.getEmail(), event.getFullName());
    }

    @KafkaListener(topics = KafkaTopics.ORDER_PLACED, groupId = "notification-service-group")
    public void onOrderPlaced(OrderPlacedEvent event) {
        log.info("Order confirmation for: {}", event.getOrderId());
        emailService.sendOrderConfirmation(event.getUserId(), event.getOrderId(), event.getTotalAmount());
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_PROCESSED, groupId = "notification-service-group")
    public void onPaymentProcessed(PaymentProcessedEvent event) {
        if ("SUCCESS".equals(event.getStatus())) {
            emailService.sendPaymentSuccess(event.getUserId(), event.getOrderId(), event.getAmount());
        } else {
            emailService.sendPaymentFailed(event.getUserId(), event.getOrderId(), event.getFailureReason());
        }
    }

    @KafkaListener(topics = KafkaTopics.ORDER_SHIPPED, groupId = "notification-service-group")
    public void onOrderShipped(OrderShippedEvent event) {
        log.info("Shipping notification for order: {}", event.getOrderId());
        emailService.sendShippingNotification(event.getUserId(), event.getOrderId(),
                event.getTrackingNumber(), event.getCarrier());
    }
}
