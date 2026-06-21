package com.shopflow.notification.service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Slf4j @Service @RequiredArgsConstructor
public class EmailService {
    private final JavaMailSender mailSender;
    private static final String FROM = "noreply@shopflow.com";

    public void sendWelcomeEmail(String to, String name) {
        send(to, "Welcome to ShopFlow, " + name + "!",
             "Hi " + name + ",\n\nWelcome to ShopFlow — your event-driven marketplace!\n\nHappy Shopping!");
    }

    public void sendOrderConfirmation(String to, String orderId, BigDecimal total) {
        send(to, "Order Confirmed #" + orderId.substring(0,8).toUpperCase(),
             "Your order has been placed!\nOrder ID: " + orderId + "\nTotal: Rs." + total +
             "\n\nWe'll notify you when it ships.");
    }

    public void sendPaymentSuccess(String to, String orderId, BigDecimal amount) {
        send(to, "Payment Received — Rs." + amount,
             "Payment of Rs." + amount + " received for order #" + orderId.substring(0,8).toUpperCase() + ".");
    }

    public void sendPaymentFailed(String to, String orderId, String reason) {
        send(to, "Payment Failed for Order #" + orderId.substring(0,8).toUpperCase(),
             "Your payment failed.\nReason: " + reason + "\n\nPlease retry or contact support.");
    }

    public void sendShippingNotification(String to, String orderId, String tracking, String carrier) {
        send(to, "Your Order Has Shipped! Tracking: " + tracking,
             "Order #" + orderId.substring(0,8).toUpperCase() + " is on its way!\n" +
             "Carrier: " + carrier + "\nTracking No: " + tracking);
    }

    private void send(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(FROM); msg.setTo(to); msg.setSubject(subject); msg.setText(body);
            mailSender.send(msg);
            log.info("Email sent to {} | {}", to, subject);
        } catch (Exception e) {
            log.error("Email send failed to {}: {}", to, e.getMessage());
        }
    }
}
