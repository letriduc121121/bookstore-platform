package com.springbook.server.common.security;

import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ErrorCode;
import java.nio.charset.StandardCharsets;

public final class PasswordPolicy {
  private PasswordPolicy() {}

  public static void validate(String password) {
    if (password == null
        || password.isBlank()
        || password.length() < 8
        || password.getBytes(StandardCharsets.UTF_8).length > 72) {
      throw new AppException(ErrorCode.INVALID_PASSWORD);
    }
  }
}
