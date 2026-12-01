package com.springbook.server.user.repository;

import com.springbook.server.user.model.Role;
import com.springbook.server.user.model.User;
import jakarta.persistence.LockModeType;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {
  long countByRoleAndDeletedAtIsNullAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
      Role role, Instant from, Instant to);

  Optional<User> findByGoogleSubject(String googleSubject);

  boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

  @EntityGraph(attributePaths = "permissions")
  Optional<User> findByIdAndRoleAndDeletedAtIsNull(Long id, Role role);

  @EntityGraph(attributePaths = "permissions")
  @Query(
      "select u from User u where u.role = :role and u.deletedAt is null"
          + " and (:active is null or u.active = :active)"
          + " and (:keyword = ''"
          + " or lower(u.fullName) like lower(concat('%', :keyword, '%'))"
          + " or lower(u.email) like lower(concat('%', :keyword, '%'))"
          + " or lower(u.phone) like lower(concat('%', :keyword, '%')))")
  Page<User> search(
      @Param("role") Role role,
      @Param("keyword") String keyword,
      @Param("active") Boolean active,
      Pageable pageable);

  Optional<User> findByEmailIgnoreCase(String email);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from User u where lower(u.email) = lower(:email)")
  Optional<User> findForLogin(@Param("email") String email);

  boolean existsByEmailIgnoreCase(String email);

  // Serializes changes to one customer's cart, including its first creation.
  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select u from User u where u.id = :id")
  Optional<User> findForUpdate(@Param("id") Long id);
}
