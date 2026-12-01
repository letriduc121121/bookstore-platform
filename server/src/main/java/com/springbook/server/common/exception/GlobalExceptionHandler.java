package com.springbook.server.common.exception;

import com.springbook.server.common.dto.ApiResponse;
import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.*;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
  public ResponseEntity<ApiResponse<Void>> uploadTooLarge(Exception ex) {
    return error(HttpStatus.PAYLOAD_TOO_LARGE, "Ảnh tối đa 5 MB");
  }

  @ExceptionHandler(
      org.springframework.web.multipart.support.MissingServletRequestPartException.class)
  public ResponseEntity<ApiResponse<Void>> missingUpload(Exception ex) {
    return error(HttpStatus.BAD_REQUEST, "Thiếu file tải lên");
  }

  @ExceptionHandler(AppException.class)
  public ResponseEntity<ApiResponse<Void>> business(AppException ex) {
    return error(ex.getStatus(), ex.getMessage());
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ApiResponse<Void>> validation(MethodArgumentNotValidException ex) {
    String message =
        ex.getBindingResult().getFieldErrors().stream()
            .map(e -> e.getField() + ": " + e.getDefaultMessage())
            .findFirst()
            .orElse("Dữ liệu không hợp lệ");
    return error(HttpStatus.BAD_REQUEST, message);
  }

  @ExceptionHandler({
    HttpMessageNotReadableException.class,
    MethodArgumentTypeMismatchException.class,
    HandlerMethodValidationException.class,
    ConstraintViolationException.class
  })
  public ResponseEntity<ApiResponse<Void>> invalidInput(Exception ex) {
    return error(HttpStatus.BAD_REQUEST, "Dữ liệu không hợp lệ");
  }

  @ExceptionHandler(BadCredentialsException.class)
  public ResponseEntity<ApiResponse<Void>> credentials(BadCredentialsException ex) {
    return error(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không đúng");
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<ApiResponse<Void>> forbidden(AccessDeniedException ex) {
    return error(HttpStatus.FORBIDDEN, "Bạn không có quyền thực hiện thao tác này");
  }

  @ExceptionHandler(NoResourceFoundException.class)
  public ResponseEntity<ApiResponse<Void>> notFound(NoResourceFoundException ex) {
    return error(HttpStatus.NOT_FOUND, "Đường dẫn không tồn tại");
  }

  @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
  public ResponseEntity<ApiResponse<Void>> method(HttpRequestMethodNotSupportedException ex) {
    return error(HttpStatus.METHOD_NOT_ALLOWED, "Phương thức không được hỗ trợ");
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  public ResponseEntity<ApiResponse<Void>> conflict(DataIntegrityViolationException ex) {
    String msg = "Dữ liệu không hợp lệ hoặc vi phạm ràng buộc dữ liệu";
    Throwable root = ex.getRootCause();
    String detail =
        root != null && root.getMessage() != null ? root.getMessage().toLowerCase() : "";
    if (detail.contains("check constraint") || detail.contains("_chk_")) {
      msg = "Số lượng hoặc dữ liệu vi phạm ràng buộc kiểm tra của hệ thống (CHECK constraint)";
    } else if (detail.contains("duplicate") || detail.contains("unique")) {
      msg = "Dữ liệu bị trùng lặp trong hệ thống";
    } else if (detail.contains("foreign key") || detail.contains("fk_")) {
      msg = "Dữ liệu đang được liên kết và sử dụng bởi đối tượng khác";
    }
    return error(HttpStatus.CONFLICT, msg);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiResponse<Void>> unexpected(Exception ex) {
    log.error("Request failed", ex);
    return error(HttpStatus.INTERNAL_SERVER_ERROR, "Lỗi hệ thống");
  }

  private ResponseEntity<ApiResponse<Void>> error(HttpStatus status, String message) {
    return ResponseEntity.status(status).body(ApiResponse.error(message));
  }
}
