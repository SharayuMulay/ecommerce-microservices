package com.shopflow.product.model;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity @Table(name = "products") @Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Product {
    @Id @Column(length = 36) @Builder.Default private String id = UUID.randomUUID().toString();
    @Column(nullable = false) private String name;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(nullable = false, precision = 10, scale = 2) private BigDecimal price;
    @Column(nullable = false) @Builder.Default private int stockQuantity = 0;
    private String imageUrl;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "category_id") private Category category;
    @Enumerated(EnumType.STRING) @Builder.Default private ProductStatus status = ProductStatus.ACTIVE;
    private String brand;
    private Double rating;
    private int reviewCount;
    @CreationTimestamp private LocalDateTime createdAt;
    @UpdateTimestamp private LocalDateTime updatedAt;
    public enum ProductStatus { ACTIVE, INACTIVE, OUT_OF_STOCK }
    public boolean isInStock() { return stockQuantity > 0; }
}
