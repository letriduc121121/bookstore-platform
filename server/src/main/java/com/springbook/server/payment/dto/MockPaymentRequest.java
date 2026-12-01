package com.springbook.server.payment.dto;

import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.payment.model.PaymentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MockPaymentRequest {
  @NotNull @Positive private Long orderId;
  @NotNull private PaymentMethod paymentMethod;
  @NotNull private PaymentStatus status;
}
