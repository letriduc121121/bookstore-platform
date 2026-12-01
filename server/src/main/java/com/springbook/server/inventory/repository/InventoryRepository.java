package com.springbook.server.inventory.repository;

import com.springbook.server.inventory.model.Inventory;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InventoryRepository extends JpaRepository<Inventory, Long> {

  Optional<Inventory> findByBook_Id(Long bookId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT i FROM Inventory i WHERE i.book.id = :bookId")
  Optional<Inventory> findForUpdate(@Param("bookId") Long bookId);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("SELECT i FROM Inventory i WHERE i.book.id = :bookId")
  List<Inventory> findForUpdateByBookId(@Param("bookId") Long bookId);

  @Query(
      """
      SELECT i FROM Inventory i
      WHERE (:keyword = ''
          OR lower(i.book.title) LIKE lower(concat('%', :keyword, '%'))
          OR lower(i.book.sku) LIKE lower(concat('%', :keyword, '%')))
        AND (:belowThreshold IS NULL
          OR (:belowThreshold = TRUE AND i.quantity - i.reservedQuantity <= i.minThreshold))
      """)
  Page<Inventory> search(
      @Param("keyword") String keyword,
      @Param("belowThreshold") Boolean belowThreshold,
      Pageable pageable);

  @Query(
      "SELECT COALESCE(SUM(i.quantity - i.reservedQuantity), 0)"
          + " FROM Inventory i WHERE i.book.id = :bookId")
  int sumAvailableByBookId(@Param("bookId") Long bookId);

  @Query("SELECT i FROM Inventory i WHERE i.book.id IN :bookIds")
  List<Inventory> findByBookIdIn(@Param("bookIds") Collection<Long> bookIds);

  default Map<Long, Integer> availableStockMap(Collection<Long> bookIds) {
    if (bookIds == null || bookIds.isEmpty()) {
      return Map.of();
    }
    return findByBookIdIn(bookIds).stream()
        .collect(
            Collectors.toMap(i -> i.getBook().getId(), Inventory::availableQuantity, Integer::sum));
  }
}
