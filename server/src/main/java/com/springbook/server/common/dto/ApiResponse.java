package com.springbook.server.common.dto;

public record ApiResponse<T>(boolean success, String message, T data) {
  public static <T> ApiResponse<T> ok(T data) {
    return new ApiResponse<>(true, "Thành công", data);
  }

  public static ApiResponse<Void> error(String message) {
    return new ApiResponse<>(false, message, null);
  }
}
