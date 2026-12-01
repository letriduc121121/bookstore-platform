package com.springbook.server.order.mapper;

import com.springbook.server.order.dto.response.OrderLookupResponse;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.order.dto.response.OrderTrackingResponse;
import com.springbook.server.order.model.Order;
import com.springbook.server.order.model.OrderItem;
import com.springbook.server.payment.model.Payment;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Component;

/** Chuyển đổi model đơn hàng sang response DTO của API. */
@Component
public class OrderMapper {

  public OrderResponse toOrderResponse(Order order) {
    Payment latestPayment = order.getPayments().isEmpty() ? null : order.getPayments().getFirst();
    return OrderResponse.builder()
        .id(order.getId())
        .orderCode(order.getOrderCode())
        .guestCode(order.getGuestCode())
        .contactEmail(order.getContactEmail())
        .userId(order.getUser() == null ? null : order.getUser().getId())
        .receiverName(order.getReceiverName())
        .phoneNumber(order.getPhoneNumber())
        .shippingAddress(order.getShippingAddress())
        .note(order.getNote())
        .status(order.getStatus())
        .paymentMethod(latestPayment == null ? null : latestPayment.getPaymentMethod())
        .paymentStatus(latestPayment == null ? null : latestPayment.getStatus())
        .totalAmount(order.getTotalAmount())
        .createdAt(order.getCreatedAt())
        .items(order.getItems().stream().map(this::toOrderItemResponse).toList())
        .history(toHistory(order))
        .build();
  }

  public OrderTrackingResponse toTrackingResponse(Order order) {
    return new OrderTrackingResponse(order.getId(), order.getStatus(), toHistory(order));
  }

  public OrderLookupResponse toLookupResponse(Order order) {
    return new OrderLookupResponse(toOrderResponse(order), toHistory(order));
  }

  private OrderResponse.Item toOrderItemResponse(OrderItem item) {
    String imageUrl =
        item.getImageUrl() == null ? item.getBook().getCoverUrl() : item.getImageUrl();
    BigDecimal lineTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
    return OrderResponse.Item.builder()
        .bookId(item.getBook().getId())
        .title(item.getBookTitle())
        .imageUrl(imageUrl)
        .unitPrice(item.getUnitPrice())
        .quantity(item.getQuantity())
        .lineTotal(lineTotal)
        .build();
  }

  private List<OrderTrackingResponse.Event> toHistory(Order order) {
    return order.getHistory().stream()
        .map(
            history -> new OrderTrackingResponse.Event(history.getStatus(), history.getChangedAt()))
        .toList();
  }
}
