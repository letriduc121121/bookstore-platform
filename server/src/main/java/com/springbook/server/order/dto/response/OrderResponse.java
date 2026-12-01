package com.springbook.server.order.dto.response;

import com.springbook.server.order.model.OrderStatus;
import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.payment.model.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class OrderResponse {
  private Long id;
  private String orderCode;
  private String guestCode;
  private String contactEmail;
  private Long userId;
  private String receiverName;
  private String phoneNumber;
  private String shippingAddress;
  private String note;
  private OrderStatus status;
  private PaymentMethod paymentMethod;
  private PaymentStatus paymentStatus;
  private BigDecimal totalAmount;
  private Instant createdAt;
  private List<Item> items;
  private List<OrderTrackingResponse.Event> history;

  @Getter
  @Builder
  public static class Item {
    private Long bookId;
    private String title;
    private String imageUrl;
    private BigDecimal unitPrice;
    private int quantity;
    private BigDecimal lineTotal;
  }
}
