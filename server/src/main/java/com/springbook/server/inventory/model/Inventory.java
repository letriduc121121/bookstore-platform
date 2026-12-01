package com.springbook.server.inventory.model;

import com.springbook.server.catalog.model.Book;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ErrorCode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** Tồn kho theo từng đầu sách (`1 book = 1 record`). */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "inventories")
public class Inventory {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "book_id", nullable = false, unique = true)
  private Book book;

  @Column(nullable = false)
  private int quantity = 0;

  @Column(name = "reserved_quantity", nullable = false)
  private int reservedQuantity = 0;

  @Column(name = "min_threshold", nullable = false)
  private int minThreshold = 5;

  @Column(name = "updated_at", nullable = false)
  private Instant updatedAt;

  @Builder
  public Inventory(Book book, int quantity, int minThreshold) {
    this.book = book;
    this.quantity = quantity;
    this.minThreshold = minThreshold;
    this.reservedQuantity = 0;
    this.updatedAt = Instant.now();
  }

  public int importStock(int quantityToAdd) {
    if (quantityToAdd <= 0) {
      throw new AppException(ErrorCode.INVALID_IMPORT_QUANTITY);
    }
    int before = this.quantity;
    this.quantity += quantityToAdd;
    this.updatedAt = Instant.now();
    return before;
  }

  public int exportStock(int quantityToDeduct) {
    if (quantityToDeduct <= 0 || this.quantity < quantityToDeduct) {
      throw new AppException(ErrorCode.INSUFFICIENT_STOCK_TO_EXPORT);
    }
    int before = this.quantity;
    this.quantity -= quantityToDeduct;
    this.updatedAt = Instant.now();
    return before;
  }

  public int adjust(int newQuantity) {
    int occupied = this.reservedQuantity;
    if (newQuantity < occupied) {
      throw new AppException(ErrorCode.INVENTORY_BELOW_OCCUPIED, occupied);
    }
    int before = this.quantity;
    this.quantity = newQuantity;
    this.updatedAt = Instant.now();
    return before;
  }

  public void updateThreshold(int newMinThreshold) {
    this.minThreshold = newMinThreshold;
  }

  public int reserve(int quantityToReserve) {
    int available = this.quantity - this.reservedQuantity;
    if (quantityToReserve <= 0 || quantityToReserve > available) {
      throw new AppException(ErrorCode.INSUFFICIENT_AVAILABLE_STOCK, book.getTitle());
    }
    int before = this.reservedQuantity;
    this.reservedQuantity += quantityToReserve;
    this.updatedAt = Instant.now();
    return before;
  }

  public int deduct(int quantityToDeduct) {
    if (quantityToDeduct <= 0 || quantityToDeduct > this.reservedQuantity) {
      throw new AppException(ErrorCode.INVALID_DEDUCT_QUANTITY);
    }
    int before = this.quantity;
    this.quantity -= quantityToDeduct;
    this.reservedQuantity -= quantityToDeduct;
    this.updatedAt = Instant.now();
    return before;
  }

  public int cancelReserve(int quantityToRelease) {
    int before = this.reservedQuantity;
    this.reservedQuantity = Math.max(0, this.reservedQuantity - quantityToRelease);
    this.updatedAt = Instant.now();
    return before;
  }

  public int deductDirect(int quantityToDeduct) {
    if (quantityToDeduct <= 0 || this.quantity < quantityToDeduct) {
      throw new AppException(ErrorCode.INSUFFICIENT_STOCK, book == null ? "" : book.getTitle());
    }
    int before = this.quantity;
    this.quantity -= quantityToDeduct;
    this.updatedAt = Instant.now();
    return before;
  }

  public int returnStock(int quantityToReturn) {
    if (quantityToReturn <= 0) {
      throw new AppException(ErrorCode.INVALID_RETURN_QUANTITY);
    }
    int before = this.quantity;
    this.quantity = Math.addExact(this.quantity, quantityToReturn);
    this.updatedAt = Instant.now();
    return before;
  }

  public int availableQuantity() {
    return this.quantity - this.reservedQuantity;
  }

  public boolean isBelowThreshold() {
    return availableQuantity() <= this.minThreshold;
  }
}
