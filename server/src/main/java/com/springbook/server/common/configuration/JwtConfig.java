package com.springbook.server.common.configuration;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.springbook.server.user.model.Role;
import java.util.Base64;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;

@Configuration
public class JwtConfig {
  @Bean
  SecretKey jwtKey(@Value("${app.jwt.secret}") String secret) {
    byte[] bytes = Base64.getDecoder().decode(secret);
    if (bytes.length < 32)
      throw new IllegalArgumentException("JWT_SECRET requires at least 32 bytes");
    return new SecretKeySpec(bytes, "HmacSHA256");
  }

  @Bean
  JwtEncoder jwtEncoder(SecretKey key) {
    return new NimbusJwtEncoder(new ImmutableSecret<>(key));
  }

  @Bean
  JwtDecoder jwtDecoder(SecretKey key, @Value("${app.jwt.issuer}") String issuer) {
    var decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    OAuth2TokenValidator<Jwt> requiredClaims =
        jwt -> {
          try {
            Long.parseLong(jwt.getSubject());
            Role.valueOf(jwt.getClaimAsString("role"));
            if (jwt.getExpiresAt() != null && Long.parseLong(jwt.getSubject()) > 0) {
              return OAuth2TokenValidatorResult.success();
            }
          } catch (RuntimeException ignored) {
            // Malformed identity claims must produce 401 before reaching a controller.
          }
          return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"));
        };
    decoder.setJwtValidator(
        new DelegatingOAuth2TokenValidator<>(
            JwtValidators.createDefaultWithIssuer(issuer), requiredClaims));
    return decoder;
  }
}
