package com.springbook.server.auth.model;

import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Getter
@Entity
@Table(name = "login_sessions")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LoginSession {
  @Id
  @Column(length = 36)
  private String id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;

  @Column(name = "expires_at", nullable = false)
  private Instant expiresAt;

  public LoginSession(String id, User user, Instant expiresAt) {
    this.id = id;
    this.user = user;
    this.expiresAt = expiresAt;
  }
}
