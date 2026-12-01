package com.springbook.server.payment.dto;

import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.payment.model.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PaymentResponse {
  private Long id;
  private Long orderId;
  private PaymentMethod paymentMethod;
  private PaymentStatus status;
  private BigDecimal amount;
  private Instant createdAt;
}
