package com.shopflow.order.service;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopflow.common.dto.PageResponse;
import com.shopflow.common.events.*;
import com.shopflow.common.exception.ShopFlowException;
import com.shopflow.order.model.*;
import com.shopflow.order.outbox.*;
import com.shopflow.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

/**
 * CHOREOGRAPHY-BASED SAGA:
 * 1. placeOrder  -> saves Order + writes OrderPlacedEvent to Outbox (SAME TX)
 * 2. Outbox publishes -> Kafka -> Product Service reserves inventory
 * 3. InventoryReserved -> Payment Service picks up and processes
 * 4. PaymentProcessed(SUCCESS) -> CONFIRMED
 *    PaymentProcessed(FAILED)  -> COMPENSATION: cancel + release inventory
 */
@Slf4j @Service @RequiredArgsConstructor @Transactional
public class OrderService {
    private final OrderRepository orderRepository;
    private final OutboxEventRepository outboxRepo;
    private final ObjectMapper objectMapper;

    public Order placeOrder(String userId, CreateOrderRequest req) {
        Order order = Order.builder().userId(userId).shippingAddress(req.getShippingAddress()).build();
        List<OrderItem> items = req.getItems().stream().map(r -> OrderItem.builder()
                .order(order).productId(r.getProductId()).productName(r.getProductName())
                .quantity(r.getQuantity()).price(r.getPrice()).build())
                .collect(Collectors.toList());
        order.setItems(items);
        order.setTotalAmount(items.stream().map(OrderItem::getSubtotal).reduce(BigDecimal.ZERO, BigDecimal::add));
        Order saved = orderRepository.save(order);

        List<OrderPlacedEvent.OrderItem> eventItems = items.stream()
                .map(i -> OrderPlacedEvent.OrderItem.builder().productId(i.getProductId())
                        .productName(i.getProductName()).quantity(i.getQuantity()).price(i.getPrice()).build())
                .collect(Collectors.toList());
        OrderPlacedEvent event = OrderPlacedEvent.of(saved.getId(), userId, eventItems, saved.getTotalAmount(), req.getShippingAddress());
        writeToOutbox(saved.getId(), "Order", "OrderPlacedEvent", KafkaTopics.ORDER_PLACED, event);
        log.info("Order placed: {} user: {}", saved.getId(), userId);
        return saved;
    }

    @KafkaListener(topics = KafkaTopics.INVENTORY_RESERVED, groupId = "order-service-group")
    public void handleInventoryReserved(InventoryReservedEvent event) {
        orderRepository.findById(event.getOrderId()).ifPresent(o -> {
            o.setStatus(Order.OrderStatus.INVENTORY_RESERVED);
            orderRepository.save(o);
            log.info("Inventory reserved for order: {}", event.getOrderId());
        });
    }

    @KafkaListener(topics = KafkaTopics.INVENTORY_FAILED, groupId = "order-service-group")
    public void handleInventoryFailed(InventoryReservedEvent event) {
        orderRepository.findById(event.getOrderId()).ifPresent(o -> {
            o.setStatus(Order.OrderStatus.CANCELLED);
            o.setFailureReason(event.getFailureReason());
            orderRepository.save(o);
            log.warn("Order CANCELLED (inventory): {}", event.getOrderId());
        });
    }

    @KafkaListener(topics = KafkaTopics.PAYMENT_PROCESSED, groupId = "order-service-group")
    public void handlePaymentProcessed(PaymentProcessedEvent event) {
        orderRepository.findById(event.getOrderId()).ifPresent(o -> {
            if ("SUCCESS".equals(event.getStatus())) {
                o.setStatus(Order.OrderStatus.CONFIRMED); o.setPaymentId(event.getPaymentId());
                log.info("Order CONFIRMED: {}", event.getOrderId());
            } else {
                o.setStatus(Order.OrderStatus.CANCELLED); o.setFailureReason(event.getFailureReason());
                writeToOutbox(o.getId(), "Order", "PaymentFailedEvent", KafkaTopics.PAYMENT_FAILED, event);
                log.warn("Order CANCELLED (payment): {}", event.getOrderId());
            }
            orderRepository.save(o);
        });
    }

    @Transactional(readOnly = true)
    public PageResponse<Order> getUserOrders(String userId, int page, int size) {
        Page<Order> p = orderRepository.findByUserId(userId, PageRequest.of(page, size));
        return PageResponse.<Order>builder().content(p.getContent()).pageNumber(page).pageSize(size)
                .totalElements(p.getTotalElements()).totalPages(p.getTotalPages()).last(p.isLast()).build();
    }

    @Transactional(readOnly = true)
    public Order getOrderByIdForUser(String orderId, String userId) {
        return orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> ShopFlowException.notFound("Order"));
    }

    public Order shipOrder(String orderId, String trackingNumber) {
        Order o = orderRepository.findById(orderId).orElseThrow(() -> ShopFlowException.notFound("Order"));
        o.setStatus(Order.OrderStatus.SHIPPED); o.setTrackingNumber(trackingNumber);
        Order saved = orderRepository.save(o);
        writeToOutbox(orderId, "Order", "OrderShippedEvent", KafkaTopics.ORDER_SHIPPED,
                OrderShippedEvent.of(orderId, o.getUserId(), trackingNumber, "FedEx"));
        return saved;
    }

    private void writeToOutbox(String aggregateId, String type, String eventType, String topic, Object payload) {
        try {
            outboxRepo.save(OutboxEvent.builder().aggregateId(aggregateId).aggregateType(type)
                    .eventType(eventType).topic(topic).payload(objectMapper.writeValueAsString(payload)).build());
        } catch (JsonProcessingException e) { throw new RuntimeException("Outbox serialization failed", e); }
    }
}
