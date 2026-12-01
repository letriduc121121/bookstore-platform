package com.springbook.server.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class AppException extends RuntimeException {
  private final HttpStatus status;

  public AppException(ErrorCode errorCode) {
    this(errorCode.getStatus(), errorCode.getMessage());
  }

  public AppException(ErrorCode errorCode, Object... messageArguments) {
    this(errorCode.getStatus(), errorCode.getMessage().formatted(messageArguments));
  }

  public AppException(HttpStatus status, String message) {
    super(message);
    this.status = status;
  }
}
