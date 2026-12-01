package com.springbook.server.auth.repository;

import com.springbook.server.auth.model.LoginSession;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

public interface LoginSessionRepository extends JpaRepository<LoginSession, String> {
  @Modifying
  @Query("delete from LoginSession s where s.id = :id")
  void deleteSession(@Param("id") String id);

  @EntityGraph(attributePaths = {"user", "user.permissions"})
  Optional<LoginSession> findByIdAndExpiresAtAfter(String id, Instant now);

  @Modifying
  @Query("delete from LoginSession s where s.user.id = :userId")
  void deleteForUser(@Param("userId") Long userId);

  @Modifying
  @Query("delete from LoginSession s where s.expiresAt < :now")
  void deleteExpired(@Param("now") Instant now);
}
