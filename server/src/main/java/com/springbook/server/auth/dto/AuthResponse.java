package com.springbook.server.auth.dto;

import com.springbook.server.user.dto.response.ProfileResponse;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponse {
  private final String accessToken;
  private final String tokenType;
  private final long expiresIn;
  private final ProfileResponse user;
}
