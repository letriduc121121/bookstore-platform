package com.springbook.server.order.model;

import com.springbook.server.catalog.model.Book;
import com.springbook.server.common.model.TimestampedEntity;
import com.springbook.server.payment.model.Payment;
import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "orders")
public class Order extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "order_code", nullable = false, unique = true, length = 30)
  private String orderCode;

  /** Mã định danh khách vãng lai (GUEST-XXXXXXXX). Null nếu là tài khoản đã đăng ký. */
  @Column(name = "guest_code", unique = true, length = 20)
  private String guestCode;

  /** Email nhận thông báo đơn hàng — bắt buộc với GUEST, tự điền từ tài khoản với CUSTOMER. */
  @Column(name = "contact_email", nullable = false, length = 255)
  private String contactEmail;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id")
  private User user;

  @Column(name = "receiver_name", nullable = false, length = 100)
  private String receiverName;

  @Column(name = "phone_number", nullable = false, length = 20)
  private String phoneNumber;

  @Column(name = "shipping_address", nullable = false, length = 500)
  private String shippingAddress;

  @Column(length = 500)
  private String note;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(nullable = false, length = 20)
  private OrderStatus status = OrderStatus.PENDING;

  @Column(name = "total_amount", nullable = false, precision = 18, scale = 2)
  private BigDecimal totalAmount = BigDecimal.ZERO;

  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
  @OrderBy("id")
  private List<OrderItem> items = new ArrayList<>();

  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
  @OrderBy("id")
  private List<OrderStatusHistory> history = new ArrayList<>();

  @OneToMany(mappedBy = "order")
  @OrderBy("id desc")
  private List<Payment> payments = new ArrayList<>();

  @Builder
  public Order(
      User user,
      String orderCode,
      String guestCode,
      String contactEmail,
      String receiverName,
      String phoneNumber,
      String shippingAddress,
      String note) {
    this.user = user;
    this.orderCode = orderCode;
    this.guestCode = guestCode;
    this.contactEmail = contactEmail;
    this.receiverName = receiverName;
    this.phoneNumber = phoneNumber;
    this.shippingAddress = shippingAddress;
    this.note = note;
    history.add(new OrderStatusHistory(this, OrderStatus.PENDING));
  }

  public void addItem(Book book, int quantity) {
    items.add(new OrderItem(this, book, quantity));
    totalAmount = totalAmount.add(book.getPrice().multiply(BigDecimal.valueOf(quantity)));
  }

  public void changeStatus(OrderStatus status) {
    this.status = status;
    history.add(new OrderStatusHistory(this, status));
  }

  public void recordPayment(Payment payment) {
    payments.add(0, payment);
  }
}
