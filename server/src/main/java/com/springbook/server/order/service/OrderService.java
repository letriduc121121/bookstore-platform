package com.springbook.server.order.service;

import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.order.dto.request.CheckoutRequest;
import com.springbook.server.order.dto.response.OrderLookupResponse;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.order.dto.response.OrderTrackingResponse;
import com.springbook.server.order.model.OrderStatus;

public interface OrderService {
  OrderResponse checkoutOrder(Long userId, CheckoutRequest checkoutRequest);

  PageResponse<OrderResponse> listUserOrders(Long userId, int page, int size);

  OrderResponse getUserOrder(Long userId, Long orderId);

  OrderResponse getUserOrderByCode(Long userId, String orderCode);

  OrderTrackingResponse getOrderTracking(Long userId, Long orderId);

  OrderTrackingResponse getOrderTrackingByCode(Long userId, String orderCode);

  OrderLookupResponse lookupPublicOrder(String orderCode, String contact);

  OrderResponse cancelOrder(Long userId, Long orderId);

  OrderResponse updateOrderStatus(Long orderId, OrderStatus status);

  PageResponse<OrderResponse> listStaffOrders(
      OrderStatus status, String keyword, int page, int size);

  OrderResponse getStaffOrder(Long orderId);
}
