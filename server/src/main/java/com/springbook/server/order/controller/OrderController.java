package com.springbook.server.order.controller;

import com.springbook.server.common.dto.*;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.order.dto.request.CheckoutRequest;
import com.springbook.server.order.dto.request.OrderStatusRequest;
import com.springbook.server.order.dto.response.OrderLookupResponse;
import com.springbook.server.order.dto.response.OrderResponse;
import com.springbook.server.order.dto.response.OrderTrackingResponse;
import com.springbook.server.order.model.OrderStatus;
import com.springbook.server.order.service.OrderService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API đặt hàng, tra cứu và xử lý đơn hàng cho khách hàng và nhân viên. */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class OrderController {
  private final OrderService orders;

  @PostMapping("/orders")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderResponse>> checkout(
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody CheckoutRequest checkoutRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(orders.checkoutOrder(user.id(), checkoutRequest)));
  }

  @GetMapping("/orders")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> list(
      @AuthenticationPrincipal CurrentUser user,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(orders.listUserOrders(user.id(), page, size)));
  }

  @GetMapping("/orders/{id}")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderResponse>> get(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(orders.getUserOrder(user.id(), id)));
  }

  @GetMapping("/orders/code/{orderCode}")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderResponse>> getByCode(
      @AuthenticationPrincipal CurrentUser user,
      @PathVariable @NotBlank @Size(max = 30) String orderCode) {
    return ResponseEntity.ok(ApiResponse.ok(orders.getUserOrderByCode(user.id(), orderCode)));
  }

  @GetMapping("/orders/{id}/tracking")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderTrackingResponse>> tracking(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(orders.getOrderTracking(user.id(), id)));
  }

  @GetMapping("/orders/code/{orderCode}/tracking")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderTrackingResponse>> trackingByCode(
      @AuthenticationPrincipal CurrentUser user,
      @PathVariable @NotBlank @Size(max = 30) String orderCode) {
    return ResponseEntity.ok(ApiResponse.ok(orders.getOrderTrackingByCode(user.id(), orderCode)));
  }

  @GetMapping("/orders/lookup")
  public ResponseEntity<ApiResponse<OrderLookupResponse>> lookup(
      @RequestParam @NotBlank @Size(max = 30) String orderCode,
      @RequestParam @NotBlank @Size(max = 255) String contact) {
    return ResponseEntity.ok(ApiResponse.ok(orders.lookupPublicOrder(orderCode, contact)));
  }

  @PutMapping("/orders/{id}/cancel")
  @PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
  public ResponseEntity<ApiResponse<OrderResponse>> cancel(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(orders.cancelOrder(user.id(), id)));
  }

  @PutMapping("/orders/{id}/status")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('ORDER_MANAGE')")
  public ResponseEntity<ApiResponse<OrderResponse>> status(
      @PathVariable @Positive Long id, @Valid @RequestBody OrderStatusRequest orderStatusRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(orders.updateOrderStatus(id, orderStatusRequest.getStatus())));
  }

  @GetMapping("/staff/orders")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('ORDER_MANAGE')")
  public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> staffList(
      @RequestParam(required = false) OrderStatus status,
      @RequestParam(defaultValue = "") String keyword,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(orders.listStaffOrders(status, keyword, page, size)));
  }

  @GetMapping("/staff/orders/{id}")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('ORDER_MANAGE')")
  public ResponseEntity<ApiResponse<OrderResponse>> staffGet(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(orders.getStaffOrder(id)));
  }
}
