package com.springbook.server.auth;

import static org.assertj.core.api.Assertions.*;

import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.RSASSASigner;
import com.nimbusds.jwt.*;
import com.springbook.server.auth.security.GoogleTokenVerifier;
import com.springbook.server.common.exception.AppException;
import java.security.*;
import java.security.interfaces.*;
import java.time.Instant;
import java.util.Date;
import org.junit.jupiter.api.*;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.test.util.ReflectionTestUtils;

class GoogleTokenVerifierTests {
  private KeyPair keyPair;
  private GoogleTokenVerifier verifier;

  @BeforeEach
  void setup() throws Exception {
    var generator = KeyPairGenerator.getInstance("RSA");
    generator.initialize(2048);
    keyPair = generator.generateKeyPair();
    verifier = new GoogleTokenVerifier("test-client", "https://unused.example/jwks");
    ReflectionTestUtils.setField(
        verifier,
        "decoder",
        NimbusJwtDecoder.withPublicKey((RSAPublicKey) keyPair.getPublic()).build());
  }

  @Test
  void acceptsSignedTokenForConfiguredClient() throws Exception {
    var identity =
        verifier.verify(token("test-client", "https://accounts.google.com", true, 300, keyPair));
    assertThat(identity.subject()).isEqualTo("google-subject");
    assertThat(identity.email()).isEqualTo("google@example.com");
  }

  @Test
  void rejectsAnotherAudienceIssuerUnverifiedEmailAndExpiredToken() throws Exception {
    for (String value :
        new String[] {
          token("another-client", "https://accounts.google.com", true, 300, keyPair),
          token("test-client", "https://attacker.example", true, 300, keyPair),
          token("test-client", "https://accounts.google.com", false, 300, keyPair),
          token("test-client", "https://accounts.google.com", true, -120, keyPair)
        }) {
      assertThatThrownBy(() -> verifier.verify(value))
          .isInstanceOf(AppException.class)
          .satisfies(ex -> assertThat(((AppException) ex).getStatus().value()).isEqualTo(401));
    }
  }

  @Test
  void rejectsMissingIssuerAndAudienceAsUnauthorized() throws Exception {
    for (String value :
        new String[] {
          token("test-client", null, true, 300, keyPair),
          token(null, "https://accounts.google.com", true, 300, keyPair)
        }) {
      assertThatThrownBy(() -> verifier.verify(value))
          .isInstanceOf(AppException.class)
          .satisfies(ex -> assertThat(((AppException) ex).getStatus().value()).isEqualTo(401));
    }
  }

  @Test
  void rejectsInvalidSignature() throws Exception {
    var generator = KeyPairGenerator.getInstance("RSA");
    generator.initialize(2048);
    String forged =
        token("test-client", "https://accounts.google.com", true, 300, generator.generateKeyPair());
    assertThatThrownBy(() -> verifier.verify(forged)).isInstanceOf(AppException.class);
  }

  private String token(String audience, String issuer, boolean verified, long lifetime, KeyPair key)
      throws Exception {
    var claims =
        new JWTClaimsSet.Builder()
            .subject("google-subject")
            .issuer(issuer)
            .audience(audience)
            .issueTime(Date.from(Instant.now().minusSeconds(180)))
            .expirationTime(Date.from(Instant.now().plusSeconds(lifetime)))
            .claim("email", "google@example.com")
            .claim("email_verified", verified)
            .claim("name", "Google User")
            .build();
    var jwt = new SignedJWT(new JWSHeader(JWSAlgorithm.RS256), claims);
    jwt.sign(new RSASSASigner((RSAPrivateKey) key.getPrivate()));
    return jwt.serialize();
  }
}
