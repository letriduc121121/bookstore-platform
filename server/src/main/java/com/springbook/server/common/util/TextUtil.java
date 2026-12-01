package com.springbook.server.common.util;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Locale;

/** Tiện ích chuẩn hóa chuỗi, email, HTML escape và định dạng tiền tệ dùng chung toàn hệ thống. */
public final class TextUtil {

  private static final Locale VI_LOCALE = Locale.forLanguageTag("vi-VN");

  private TextUtil() {}

  public static String trimToEmpty(String value) {
    return value == null ? "" : value.strip();
  }

  public static String trimToNull(String value) {
    if (value == null) return null;
    String stripped = value.strip();
    return stripped.isEmpty() ? null : stripped;
  }

  public static String normalizeEmail(String email) {
    return email == null ? "" : email.strip().toLowerCase(Locale.ROOT);
  }

  public static String formatVnd(BigDecimal amount) {
    NumberFormat nf = NumberFormat.getNumberInstance(VI_LOCALE);
    return nf.format(amount == null ? BigDecimal.ZERO : amount) + "đ";
  }

  public static String escapeHtml(String value) {
    if (value == null) return "";
    return value
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;");
  }
}
