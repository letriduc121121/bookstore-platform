package com.springbook.server.payment.repository;

import com.springbook.server.payment.model.Payment;
import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.payment.model.PaymentStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
  List<Payment> findByOrder_Id(Long orderId);

  Optional<Payment> findTopByOrder_IdAndPaymentMethodAndStatusOrderByIdDesc(
      Long orderId, PaymentMethod paymentMethod, PaymentStatus status);

  boolean existsByOrder_IdAndPaymentMethodAndStatusNot(
      Long orderId, PaymentMethod paymentMethod, PaymentStatus status);
}
