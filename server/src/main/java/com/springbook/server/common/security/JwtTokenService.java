package com.springbook.server.common.security;

import com.springbook.server.auth.model.LoginSession;
import com.springbook.server.auth.repository.LoginSessionRepository;
import com.springbook.server.user.model.User;
import java.time.*;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class JwtTokenService {
  private final JwtEncoder encoder;
  private final String issuer;
  private final Duration ttl;
  private final LoginSessionRepository sessions;

  public JwtTokenService(
      JwtEncoder encoder,
      LoginSessionRepository sessions,
      @Value("${app.jwt.issuer}") String issuer,
      @Value("${app.jwt.ttl:1h}") Duration ttl) {
    this.encoder = encoder;
    this.sessions = sessions;
    this.issuer = issuer;
    this.ttl = ttl;
  }

  @Transactional
  public IssuedToken issue(User user) {
    Instant now = Instant.now();
    String sessionId = UUID.randomUUID().toString();
    sessions.save(new LoginSession(sessionId, user, now.plus(ttl)));
    var claims =
        JwtClaimsSet.builder()
            .issuer(issuer)
            .id(sessionId)
            .subject(user.getId().toString())
            .issuedAt(now)
            .expiresAt(now.plus(ttl))
            .claim("userId", user.getId())
            .claim("username", user.getEmail())
            .claim("role", user.getRole().name())
            .build();
    var header = JwsHeader.with(MacAlgorithm.HS256).build();
    return new IssuedToken(
        encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue(), ttl.toSeconds());
  }

  @Scheduled(fixedDelay = 3600000)
  @Transactional
  public void removeExpiredSessions() {
    sessions.deleteExpired(Instant.now());
  }

  public record IssuedToken(String value, long expiresIn) {
    @Override
    public String toString() {
      return "IssuedToken[REDACTED]";
    }
  }
}
