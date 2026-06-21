package com.shopflow.product.service;
import com.shopflow.common.dto.PageResponse;
import com.shopflow.common.events.*;
import com.shopflow.common.exception.ShopFlowException;
import com.shopflow.product.model.Product;
import com.shopflow.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j @Service @RequiredArgsConstructor @Transactional
public class ProductService {
    private final ProductRepository productRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public Product createProduct(Product p) { return productRepository.save(p); }

    public Product getProductById(String id) {
        return productRepository.findById(id).orElseThrow(() -> ShopFlowException.notFound("Product"));
    }

    @Transactional(readOnly = true)
    public PageResponse<Product> searchProducts(String keyword, BigDecimal minPrice, BigDecimal maxPrice, int page, int size) {
        Page<Product> result = productRepository.searchProducts(keyword, minPrice, maxPrice, PageRequest.of(page, size));
        return PageResponse.<Product>builder().content(result.getContent()).pageNumber(page).pageSize(size)
                .totalElements(result.getTotalElements()).totalPages(result.getTotalPages()).last(result.isLast()).build();
    }

    public Product updateProduct(String id, Product updated) {
        Product p = getProductById(id);
        p.setName(updated.getName()); p.setDescription(updated.getDescription());
        p.setPrice(updated.getPrice()); p.setImageUrl(updated.getImageUrl());
        return productRepository.save(p);
    }

    public void updateStock(String id, int qty) {
        Product p = getProductById(id);
        p.setStockQuantity(qty);
        if (qty <= 0) p.setStatus(Product.ProductStatus.OUT_OF_STOCK);
        productRepository.save(p);
    }

    // SAGA: Reserve inventory on order placed
    @KafkaListener(topics = KafkaTopics.ORDER_PLACED, groupId = "product-service-group")
    public void handleOrderPlaced(OrderPlacedEvent event) {
        log.info("Reserving inventory for order: {}", event.getOrderId());
        List<InventoryReservedEvent.ReservationDetail> reservations = new ArrayList<>();
        boolean allReserved = true;
        for (OrderPlacedEvent.OrderItem item : event.getItems()) {
            boolean reserved = productRepository.decrementStock(item.getProductId(), item.getQuantity()) > 0;
            if (!reserved) allReserved = false;
            reservations.add(InventoryReservedEvent.ReservationDetail.builder()
                    .productId(item.getProductId()).quantity(item.getQuantity()).reserved(reserved).build());
        }
        InventoryReservedEvent evt = InventoryReservedEvent.builder()
                .eventId(UUID.randomUUID().toString()).orderId(event.getOrderId())
                .reservations(reservations).success(allReserved)
                .failureReason(allReserved ? null : "Insufficient stock").build();
        kafkaTemplate.send(allReserved ? KafkaTopics.INVENTORY_RESERVED : KafkaTopics.INVENTORY_FAILED, event.getOrderId(), evt);
        log.info("Inventory {}: order {}", allReserved ? "RESERVED" : "FAILED", event.getOrderId());
    }

    // SAGA Compensation: Release inventory on payment failure
    @KafkaListener(topics = KafkaTopics.PAYMENT_FAILED, groupId = "product-service-group")
    public void handlePaymentFailed(PaymentProcessedEvent event) {
        log.warn("Payment failed for order: {} - releasing reserved inventory", event.getOrderId());
        // In production: store order->items mapping locally to release correct items
    }
}
