package com.springbook.server.catalog.repository;

import com.springbook.server.catalog.model.Category;
import jakarta.persistence.LockModeType;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CategoryRepository extends JpaRepository<Category, Long> {
  List<Category> findByDeletedAtIsNullAndActiveTrue(Sort sort);

  List<Category> findAllByIdInAndDeletedAtIsNullAndActiveTrue(Collection<Long> ids);

  @Query(
      "select c from Category c where c.deletedAt is null"
          + " and (:keyword = '' or lower(c.name) like lower(concat('%', :keyword, '%'))"
          + " or lower(coalesce(c.description, '')) like lower(concat('%', :keyword, '%')))")
  Page<Category> search(@Param("keyword") String keyword, Pageable pageable);

  Optional<Category> findByIdAndDeletedAtIsNull(Long id);

  Optional<Category> findByIdAndDeletedAtIsNullAndActiveTrue(Long id);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select c from Category c where c.id = :id")
  Optional<Category> findForUpdate(@Param("id") Long id);

  boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
