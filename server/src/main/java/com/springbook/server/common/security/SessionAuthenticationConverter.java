package com.springbook.server.common.security;

import com.springbook.server.auth.repository.LoginSessionRepository;
import com.springbook.server.user.model.Role;
import java.time.Instant;
import java.util.ArrayList;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.*;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.InvalidBearerTokenException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class SessionAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {
  private final LoginSessionRepository sessions;

  @Override
  @Transactional(readOnly = true)
  public AbstractAuthenticationToken convert(Jwt token) {
    if (token.getId() == null) throw new InvalidBearerTokenException("Missing login session");
    var session =
        sessions
            .findByIdAndExpiresAtAfter(token.getId(), Instant.now())
            .orElseThrow(() -> new InvalidBearerTokenException("Session expired or logged out"));
    var user = session.getUser();
    if (!user.isActive()
        || user.getDeletedAt() != null
        || !user.getId().toString().equals(token.getSubject())) {
      throw new InvalidBearerTokenException("Account unavailable");
    }
    var authorities = new ArrayList<SimpleGrantedAuthority>();
    authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
    if (user.getRole() == Role.STAFF) {
      user.getPermissions().forEach(p -> authorities.add(new SimpleGrantedAuthority(p.name())));
    }
    return UsernamePasswordAuthenticationToken.authenticated(
        new CurrentUser(user.getId(), user.getRole().name(), session.getId()), null, authorities);
  }
}
