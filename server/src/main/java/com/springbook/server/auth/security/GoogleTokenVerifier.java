package com.springbook.server.auth.security;

import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ErrorCode;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

@Component
public class GoogleTokenVerifier {
  private final NimbusJwtDecoder decoder;
  private final String clientId;

  public GoogleTokenVerifier(
      @Value("${app.google.client-id:}") String clientId,
      @Value("${app.google.jwk-set-uri:https://www.googleapis.com/oauth2/v3/certs}") String jwks) {
    this.clientId = clientId;
    decoder = NimbusJwtDecoder.withJwkSetUri(jwks).jwsAlgorithm(SignatureAlgorithm.RS256).build();
    decoder.setJwtValidator(new JwtTimestampValidator());
  }

  public Identity verify(String idToken) {
    if (clientId.isBlank()) throw new AppException(ErrorCode.GOOGLE_NOT_CONFIGURED);
    try {
      Jwt token = decoder.decode(idToken);
      String issuer = token.getClaimAsString("iss");
      if (!("accounts.google.com".equals(issuer) || "https://accounts.google.com".equals(issuer))
          || token.getAudience() == null
          || !token.getAudience().contains(clientId)
          || token.getExpiresAt() == null
          || !token.getExpiresAt().isAfter(Instant.now())
          || token.getSubject() == null
          || token.getSubject().isBlank()
          || !Boolean.TRUE.equals(token.getClaimAsBoolean("email_verified"))) {
        throw new BadJwtException("Invalid Google identity");
      }
      String email = token.getClaimAsString("email");
      if (email == null || email.isBlank()) throw new BadJwtException("Missing email");
      String name = token.getClaimAsString("name");
      return new Identity(token.getSubject(), email, name == null || name.isBlank() ? email : name);
    } catch (JwtException | IllegalArgumentException ex) {
      throw new AppException(ErrorCode.INVALID_GOOGLE_TOKEN);
    }
  }

  public record Identity(String subject, String email, String fullName) {}
}
