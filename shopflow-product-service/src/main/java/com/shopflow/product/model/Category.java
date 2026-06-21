package com.shopflow.product.model;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;
import java.util.UUID;

@Entity @Table(name = "categories") @Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Category {
    @Id @Column(length = 36) @Builder.Default private String id = UUID.randomUUID().toString();
    @Column(nullable = false, unique = true) private String name;
    private String description;
    private String imageUrl;
    @OneToMany(mappedBy = "category", fetch = FetchType.LAZY) private List<Product> products;
}
