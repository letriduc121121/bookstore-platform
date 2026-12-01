package com.springbook.server.notification.model;

import com.springbook.server.order.model.Order;
import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * Bản ghi hòm thư thông báo Email của người dùng (`email_messages`). Lưu mọi email chào mừng tài
 * khoản, xác nhận đơn hàng, cập nhật trạng thái và log gửi SMTP.
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "email_messages")
public class EmailMessage {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id")
  private User user;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "order_id")
  private Order order;

  @Column(name = "order_code", length = 30)
  private String orderCode;

  @Column(name = "recipient_email", nullable = false, length = 255)
  private String recipientEmail;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(name = "event_type", nullable = false, length = 40)
  private EmailEventType eventType;

  @Column(nullable = false, length = 255)
  private String subject;

  @Column(name = "content_html", nullable = false, length = 65535)
  private String contentHtml;

  @Enumerated(EnumType.STRING)
  @JdbcTypeCode(SqlTypes.VARCHAR)
  @Column(name = "delivery_status", nullable = false, length = 20)
  private EmailDeliveryStatus deliveryStatus = EmailDeliveryStatus.PENDING;

  @Column(name = "error_message", length = 500)
  private String errorMessage;

  @Column(name = "is_read", nullable = false)
  private boolean read = false;

  @Column(name = "sent_at")
  private Instant sentAt;

  @Column(name = "read_at")
  private Instant readAt;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  @Builder
  public EmailMessage(
      User user,
      Order order,
      String recipientEmail,
      EmailEventType eventType,
      String subject,
      String contentHtml) {
    this.user = user;
    this.order = order;
    this.orderCode = order != null ? order.getOrderCode() : null;
    this.recipientEmail = recipientEmail;
    this.eventType = eventType;
    this.subject = subject;
    this.contentHtml = contentHtml;
    this.deliveryStatus = EmailDeliveryStatus.PENDING;
    this.read = false;
    this.createdAt = Instant.now();
  }

  public void markSent() {
    this.deliveryStatus = EmailDeliveryStatus.SENT;
    this.sentAt = Instant.now();
    this.errorMessage = null;
  }

  public void markSkipped(String reason) {
    this.deliveryStatus = EmailDeliveryStatus.SKIPPED;
    this.errorMessage = truncateError(reason);
  }

  public void markFailed(String reason) {
    this.deliveryStatus = EmailDeliveryStatus.FAILED;
    this.errorMessage = truncateError(reason);
  }

  public void markRead() {
    if (!this.read) {
      this.read = true;
      this.readAt = Instant.now();
    }
  }

  private static String truncateError(String reason) {
    if (reason == null) return null;
    return reason.length() <= 500 ? reason : reason.substring(0, 500);
  }
}
