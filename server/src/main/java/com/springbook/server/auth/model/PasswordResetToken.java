package com.springbook.server.auth.model;

import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @Column(name = "otp_code", nullable = false, length = 10)
  private String otpCode;

  @Column(name = "expires_at", nullable = false)
  private Instant expiresAt;

  @Column(name = "used_at")
  private Instant usedAt;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  public PasswordResetToken(User user, String otpCode, Instant expiresAt) {
    this.user = user;
    this.otpCode = otpCode;
    this.expiresAt = expiresAt;
    this.createdAt = Instant.now();
  }

  public boolean isValidAt(Instant now) {
    return usedAt == null && expiresAt.isAfter(now);
  }

  public void markUsed() {
    this.usedAt = Instant.now();
  }
}
