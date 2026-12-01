package com.springbook.server.inventory.model;

import com.springbook.server.user.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** Lịch sử biến động tồn kho. */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "inventory_transactions")
public class InventoryTransaction {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "inventory_id", nullable = false)
  private Inventory inventory;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 20)
  private InventoryTransactionType type;

  @Column(nullable = false)
  private int delta;

  @Column(name = "qty_before", nullable = false)
  private int qtyBefore;

  @Column(name = "qty_after", nullable = false)
  private int qtyAfter;

  @Column(name = "reserved_delta", nullable = false)
  private int reservedDelta = 0;

  @Column(name = "reference_id")
  private Long orderId;

  @Column(length = 500)
  private String note;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "created_by")
  private User createdBy;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  @Builder
  public InventoryTransaction(
      Inventory inventory,
      InventoryTransactionType type,
      int delta,
      int qtyBefore,
      int reservedDelta,
      Long orderId,
      String note,
      User createdBy) {
    this.inventory = inventory;
    this.type = type;
    this.delta = delta;
    this.qtyBefore = qtyBefore;
    this.qtyAfter = qtyBefore + delta;
    this.reservedDelta = reservedDelta;
    this.orderId = orderId;
    this.note = note;
    this.createdBy = createdBy;
    this.createdAt = Instant.now();
  }

  public InventoryTransaction(
      Inventory inventory,
      InventoryTransactionType type,
      int delta,
      int qtyBefore,
      String note,
      User createdBy) {
    this(inventory, type, delta, qtyBefore, 0, null, note, createdBy);
  }
}
