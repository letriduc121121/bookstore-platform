package com.springbook.server.order.repository;

import com.springbook.server.order.model.*;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface OrderRepository extends JpaRepository<Order, Long> {
  Page<Order> findByUser_Id(Long userId, Pageable pageable);

  List<Order> findByCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAsc(
      Instant from, Instant to);

  Optional<Order> findByIdAndUser_Id(Long id, Long userId);

  Page<Order> findByStatus(OrderStatus status, Pageable pageable);

  Optional<Order> findByOrderCodeAndUser_Id(String orderCode, Long userId);

  Optional<Order> findByOrderCodeIgnoreCase(String orderCode);

  boolean existsByUser_Id(Long userId);

  @Query(
      "select o from Order o where (:status is null or o.status = :status) and (:keyword ="
          + " '' or lower(o.orderCode) like lower(concat('%', :keyword, '%')) or"
          + " lower(coalesce(o.guestCode, '')) like lower(concat('%', :keyword, '%')) or"
          + " lower(o.receiverName) like lower(concat('%', :keyword, '%')) or"
          + " lower(o.phoneNumber) like lower(concat('%', :keyword, '%')))")
  Page<Order> searchForStaff(
      @Param("status") OrderStatus status, @Param("keyword") String keyword, Pageable pageable);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select o from Order o where o.id = :id")
  Optional<Order> findForUpdate(@Param("id") Long id);
}
