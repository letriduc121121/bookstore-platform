package com.springbook.server.common.util;

import java.text.Normalizer;
import java.util.Locale;

/**
 * Tiện ích sinh slug URL-friendly từ chuỗi Unicode.
 *
 * <p>Thuật toán:
 *
 * <ol>
 *   <li>NFD-normalise → tách ký tự cơ bản và dấu
 *   <li>Xoá tất cả combining diacritical marks (\p{Mn})
 *   <li>Lowercase (Locale.ROOT)
 *   <li>Thay mọi ký tự không phải [a-z0-9] thành hyphen
 *   <li>Gộp nhiều hyphen liên tiếp thành một, cắt đầu/cuối
 *   <li>Ghép suffix phía sau
 * </ol>
 *
 * <p>Ví dụ: {@code SlugUtil.of("Lập Trình Java Nâng Cao", "bk-001")} → {@code
 * "lap-trinh-java-nang-cao-bk-001"}
 */
public final class SlugUtil {

  private SlugUtil() {}

  /**
   * Sinh slug từ {@code title} ghép với {@code suffix}.
   *
   * @param title tiêu đề gốc (có thể chứa Unicode)
   * @param suffix hậu tố đảm bảo tính duy nhất (ví dụ: SKU)
   * @return slug ASCII-only, lowercase, không rỗng
   */
  public static String of(String title, String suffix) {
    String base = title == null ? "" : title;
    String normalized =
        Normalizer.normalize(base, Normalizer.Form.NFD)
            .replaceAll("\\p{Mn}", "")
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("-{2,}", "-")
            .replaceAll("^-+|-+$", "");

    String suf =
        (suffix == null ? "" : suffix)
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("-{2,}", "-")
            .replaceAll("^-+|-+$", "");

    if (normalized.isEmpty() && suf.isEmpty()) {
      return "book";
    }
    if (normalized.isEmpty()) {
      return suf;
    }
    if (suf.isEmpty()) {
      return normalized;
    }
    return normalized + "-" + suf;
  }
}
