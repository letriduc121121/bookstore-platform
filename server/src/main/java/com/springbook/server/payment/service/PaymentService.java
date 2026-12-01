package com.springbook.server.payment.service;

import com.springbook.server.payment.dto.*;

public interface PaymentService {
  PaymentResponse processMockPayment(Long userId, MockPaymentRequest request);
}
