package com.springbook.server.common.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/** Danh mục lỗi nghiệp vụ dùng chung, gồm mã HTTP và thông báo. */
@Getter
@RequiredArgsConstructor
public enum ErrorCode {
  EMAIL_ALREADY_USED(HttpStatus.CONFLICT, "Email đã được sử dụng"),
  PASSWORD_LOGIN_REQUIRED(
      HttpStatus.CONFLICT, "Email đã có tài khoản. Vui lòng đăng nhập bằng mật khẩu"),
  INVALID_RESET_REQUEST(HttpStatus.BAD_REQUEST, "Mã OTP hoặc email không hợp lệ"),
  INVALID_OR_EXPIRED_OTP(HttpStatus.BAD_REQUEST, "Mã OTP không đúng hoặc đã hết hạn"),
  ACCOUNT_DISABLED(HttpStatus.FORBIDDEN, "Tài khoản đã bị khóa hoặc xóa"),
  GOOGLE_NOT_CONFIGURED(HttpStatus.SERVICE_UNAVAILABLE, "Chưa cấu hình Google Client ID"),
  INVALID_GOOGLE_TOKEN(HttpStatus.UNAUTHORIZED, "Google ID token không hợp lệ"),
  INVALID_PASSWORD(HttpStatus.BAD_REQUEST, "Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte UTF-8"),

  INVALID_PRICE_RANGE(HttpStatus.BAD_REQUEST, "Giá tối thiểu không được lớn hơn giá tối đa"),
  SKU_ALREADY_USED(HttpStatus.CONFLICT, "SKU đã được sử dụng"),
  CATEGORY_NAME_ALREADY_EXISTS(HttpStatus.CONFLICT, "Tên danh mục đã tồn tại"),

  INVALID_IMPORT_QUANTITY(HttpStatus.BAD_REQUEST, "Số lượng nhập phải lớn hơn 0"),
  INSUFFICIENT_STOCK_TO_EXPORT(HttpStatus.CONFLICT, "Không đủ tồn kho để xuất"),
  INSUFFICIENT_AVAILABLE_STOCK(HttpStatus.CONFLICT, "Không đủ tồn khả dụng: %s"),
  INVALID_CLOSE_SALE_QUANTITY(HttpStatus.CONFLICT, "Số lượng đóng bán không hợp lệ"),
  INVENTORY_BELOW_OCCUPIED(
      HttpStatus.CONFLICT, "Số lượng mới không được nhỏ hơn %d (đang giữ + đang bán)"),
  INVALID_DEDUCT_QUANTITY(HttpStatus.CONFLICT, "Số lượng xuất không hợp lệ"),
  INSUFFICIENT_STOCK(HttpStatus.CONFLICT, "Không đủ tồn kho: %s"),
  INVALID_RETURN_QUANTITY(HttpStatus.BAD_REQUEST, "Số lượng hoàn phải lớn hơn 0"),

  EMPTY_CART(HttpStatus.BAD_REQUEST, "Giỏ hàng trống"),
  MAX_BOOK_QUANTITY_EXCEEDED(HttpStatus.BAD_REQUEST, "Tối đa 999 cuốn mỗi sách"),
  BOOK_INVENTORY_NOT_INITIALIZED(HttpStatus.CONFLICT, "Sách chưa có tồn kho: %s"),
  BOOK_OUT_OF_STOCK(HttpStatus.CONFLICT, "Sách không đủ tồn kho: %s"),
  GUEST_ORDER_CANNOT_SELF_CANCEL(
      HttpStatus.FORBIDDEN, "Đơn hàng khách vãng lai không thể tự hủy, vui lòng liên hệ hotline"),
  ORDER_NOT_PENDING(HttpStatus.CONFLICT, "Chỉ có thể hủy đơn khi chưa xác nhận"),
  INVALID_ORDER_STATUS_TRANSITION(HttpStatus.CONFLICT, "Không thể chuyển trạng thái đơn hàng"),

  CART_QUANTITY_EXCEEDS_LIMIT(HttpStatus.CONFLICT, "Số lượng vượt tồn kho hoặc giới hạn 999 cuốn"),

  CURRENT_PASSWORD_INVALID_FORMAT(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không hợp lệ"),
  CURRENT_PASSWORD_INCORRECT(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng"),
  ACCOUNT_PASSWORD_REQUIRED(HttpStatus.BAD_REQUEST, "Cần mật khẩu khi tạo tài khoản"),
  INVALID_MANAGED_ROLE(HttpStatus.BAD_REQUEST, "Role không hợp lệ"),
  CUSTOMER_PERMISSIONS_NOT_ALLOWED(HttpStatus.BAD_REQUEST, "Customer không có quyền nhân viên");

  private final HttpStatus status;
  private final String message;
}
