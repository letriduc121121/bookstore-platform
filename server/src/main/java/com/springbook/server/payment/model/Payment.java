package com.springbook.server.payment.model;

import com.springbook.server.common.model.TimestampedEntity;
import com.springbook.server.order.model.Order;
import jakarta.persistence.*;
import java.math.BigDecimal;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "payments")
public class Payment extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "order_id", nullable = false)
  private Order order;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(name = "payment_method", nullable = false, length = 30)
  private PaymentMethod paymentMethod;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 20)
  private PaymentStatus status;

  @Column(nullable = false, precision = 18, scale = 2)
  private BigDecimal amount;

  public Payment(Order order, PaymentMethod paymentMethod, PaymentStatus status) {
    this.order = order;
    this.paymentMethod = paymentMethod;
    this.status = status;
    this.amount = order.getTotalAmount();
  }

  public void markSuccess() {
    this.status = PaymentStatus.SUCCESS;
  }

  public void markFailed() {
    this.status = PaymentStatus.FAILED;
  }
}
