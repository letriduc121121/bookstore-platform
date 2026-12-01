package com.springbook.server.payment.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.payment.dto.*;
import com.springbook.server.payment.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API xử lý thanh toán đơn hàng. */
@RestController
@RequestMapping("/api/v1/payments")
@PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
@RequiredArgsConstructor
public class PaymentController {
  private final PaymentService payments;

  @PostMapping("/mock")
  public ResponseEntity<ApiResponse<PaymentResponse>> mock(
      @AuthenticationPrincipal CurrentUser user, @Valid @RequestBody MockPaymentRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(payments.processMockPayment(user.id(), request)));
  }
}
