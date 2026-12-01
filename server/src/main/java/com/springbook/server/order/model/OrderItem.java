package com.springbook.server.order.model;

import com.springbook.server.catalog.model.Book;
import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "order_items")
public class OrderItem {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "order_id", nullable = false)
  private Order order;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "book_id", nullable = false)
  private Book book;

  @Column(name = "book_title", nullable = false)
  private String bookTitle;

  @Column(name = "image_url", length = 500)
  private String imageUrl;

  @Column(name = "unit_price", nullable = false, precision = 15, scale = 2)
  private BigDecimal unitPrice;

  @Column(nullable = false)
  private int quantity;

  @Column(name = "line_total", nullable = false, precision = 18, scale = 2)
  private BigDecimal lineTotal;

  public OrderItem(Order order, Book book, int quantity) {
    this.order = order;
    this.book = book;
    this.bookTitle = book.getTitle();
    this.imageUrl = book.getCoverUrl();
    this.unitPrice = book.getPrice();
    this.quantity = quantity;
    this.lineTotal = this.unitPrice.multiply(BigDecimal.valueOf(quantity));
  }
}
