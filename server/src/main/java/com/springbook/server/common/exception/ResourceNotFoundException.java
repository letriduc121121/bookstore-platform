package com.springbook.server.common.exception;

import org.springframework.http.HttpStatus;

public class ResourceNotFoundException extends AppException {
  public ResourceNotFoundException(String resource) {
    super(HttpStatus.NOT_FOUND, resource + " không tồn tại");
  }
}
