package com.springbook.server.payment.mapper;

import com.springbook.server.payment.dto.PaymentResponse;
import com.springbook.server.payment.model.Payment;
import org.springframework.stereotype.Component;

@Component
public class PaymentMapper {
  public PaymentResponse toResponse(Payment payment) {
    return new PaymentResponse(
        payment.getId(),
        payment.getOrder().getId(),
        payment.getPaymentMethod(),
        payment.getStatus(),
        payment.getAmount(),
        payment.getCreatedAt());
  }
}
