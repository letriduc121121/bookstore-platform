package com.springbook.server.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PasswordResetResponse {
  private String temporaryPassword;
  private String message;
}
