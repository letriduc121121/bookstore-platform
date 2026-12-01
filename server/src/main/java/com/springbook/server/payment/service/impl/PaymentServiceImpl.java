package com.springbook.server.payment.service.impl;

import com.springbook.server.common.exception.*;
import com.springbook.server.notification.service.EmailService;
import com.springbook.server.order.model.*;
import com.springbook.server.order.repository.OrderRepository;
import com.springbook.server.payment.dto.*;
import com.springbook.server.payment.mapper.PaymentMapper;
import com.springbook.server.payment.model.*;
import com.springbook.server.payment.repository.PaymentRepository;
import com.springbook.server.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {
  private final OrderRepository orders;
  private final PaymentRepository payments;
  private final PaymentMapper paymentMapper;
  private final EmailService emailService;

  @Transactional
  public PaymentResponse processMockPayment(Long userId, MockPaymentRequest request) {
    Order order =
        orders
            .findForUpdate(request.getOrderId())
            .filter(o -> o.getUser().getId().equals(userId))
            .orElseThrow(() -> new ResourceNotFoundException("Đơn hàng"));
    if (order.getStatus() != OrderStatus.PENDING) {
      throw new AppException(HttpStatus.CONFLICT, "Đơn hàng không còn chờ thanh toán");
    }
    if (request.getPaymentMethod() == PaymentMethod.COD) {
      return handleCodPayment(order, request.getStatus());
    }
    if (request.getStatus() == PaymentStatus.PENDING) {
      throw new AppException(HttpStatus.BAD_REQUEST, "MOCK_BANKING chỉ hỗ trợ SUCCESS hoặc FAILED");
    }
    Payment payment =
        payments.saveAndFlush(new Payment(order, request.getPaymentMethod(), request.getStatus()));
    if (request.getStatus() == PaymentStatus.SUCCESS) {
      order.changeStatus(OrderStatus.PAID);
      emailService.sendOrderStatusChangedEmail(order, OrderStatus.PAID);
    }
    return paymentMapper.toResponse(payment);
  }

  private PaymentResponse handleCodPayment(Order order, PaymentStatus status) {
    if (status == PaymentStatus.FAILED) {
      throw new AppException(
          HttpStatus.BAD_REQUEST, "Thanh toán COD không hỗ trợ trạng thái FAILED");
    }
    var existingPending =
        payments.findTopByOrder_IdAndPaymentMethodAndStatusOrderByIdDesc(
            order.getId(), PaymentMethod.COD, PaymentStatus.PENDING);
    if (status == PaymentStatus.PENDING) {
      if (existingPending.isPresent()) {
        throw new AppException(HttpStatus.CONFLICT, "Đơn hàng đã chọn thanh toán COD");
      }
      return paymentMapper.toResponse(
          payments.saveAndFlush(new Payment(order, PaymentMethod.COD, PaymentStatus.PENDING)));
    }
    Payment payment =
        existingPending
            .map(
                p -> {
                  p.markSuccess();
                  return payments.saveAndFlush(p);
                })
            .orElseGet(
                () ->
                    payments.saveAndFlush(
                        new Payment(order, PaymentMethod.COD, PaymentStatus.SUCCESS)));
    order.changeStatus(OrderStatus.PAID);
    emailService.sendOrderStatusChangedEmail(order, OrderStatus.PAID);
    return paymentMapper.toResponse(payment);
  }
}
