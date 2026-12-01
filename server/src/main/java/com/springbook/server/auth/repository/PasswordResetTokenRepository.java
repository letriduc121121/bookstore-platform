package com.springbook.server.auth.repository;

import com.springbook.server.auth.model.PasswordResetToken;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

  Optional<PasswordResetToken> findTopByUser_IdAndOtpCodeAndUsedAtIsNullOrderByIdDesc(
      Long userId, String otpCode);

  @Modifying
  @Query(
      "UPDATE PasswordResetToken t SET t.usedAt = :now "
          + "WHERE t.user.id = :userId AND t.usedAt IS NULL")
  int invalidateAllForUser(@Param("userId") Long userId, @Param("now") Instant now);
}
