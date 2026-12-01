package com.springbook.server.catalog.repository;

import com.springbook.server.catalog.model.Book;
import jakarta.persistence.LockModeType;
import java.math.BigDecimal;
import java.util.Optional;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long> {

  @Query(
      "select distinct b from Book b left join b.categories c where"
          + " (:includeInactive = true or b.active = true) and"
          + " (:keyword = '' or lower(b.title) like lower(concat('%', :keyword, '%')) or"
          + " lower(b.authorName) like lower(concat('%', :keyword, '%'))) and (:categoryId is null"
          + " or (c.id = :categoryId and c.deletedAt is null and c.active = true)) and"
          + " (:minPrice is null or b.price >= :minPrice)"
          + " and (:maxPrice is null or b.price <= :maxPrice) and (:minRating is null or"
          + " b.averageRating >= :minRating) and (:inStock is null or (:inStock = true and (select"
          + " coalesce(sum(i.quantity - i.reservedQuantity), 0) from Inventory i"
          + " where i.book.id = b.id) > 0) or (:inStock = false and (select coalesce(sum(i.quantity"
          + " - i.reservedQuantity), 0) from Inventory i where i.book.id = b.id)"
          + " <= 0))")
  Page<Book> search(
      @Param("keyword") String keyword,
      @Param("categoryId") Long categoryId,
      @Param("includeInactive") boolean includeInactive,
      @Param("minPrice") BigDecimal minPrice,
      @Param("maxPrice") BigDecimal maxPrice,
      @Param("minRating") BigDecimal minRating,
      @Param("inStock") Boolean inStock,
      Pageable pageable);

  Optional<Book> findByIdAndActiveTrue(Long id);

  Optional<Book> findBySlugAndActiveTrue(String slug);

  boolean existsBySkuIgnoreCaseAndIdNot(String sku, Long id);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select b from Book b where b.id = :id")
  Optional<Book> findForUpdate(@Param("id") Long id);
}
