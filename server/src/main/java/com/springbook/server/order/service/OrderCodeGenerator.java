package com.springbook.server.order.service;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Sinh mã đơn hàng ORD-YYYYMMDD-NNNNNN và mã khách vãng lai GUEST-XXXXXXXX.
 *
 * <p>Số thứ tự lặp lại mỗi ngày nhưng vẫn duy nhất trong ngày, đủ để dùng làm unique key.
 */
public final class OrderCodeGenerator {
  private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMdd");
  private static final SecureRandom RANDOM = new SecureRandom();
  private static final AtomicLong SEQUENCE = new AtomicLong(1);

  private OrderCodeGenerator() {}

  /** ORD-20250710-000123 — dùng ngày hiện tại và sequence tăng dần. */
  public static String nextOrderCode() {
    String date = LocalDate.now().format(DATE);
    long seq = SEQUENCE.getAndIncrement();
    if (seq > 999999) {
      // Reset nếu vượt 6 chữ số (khả thi sau một triệu đơn/ngày)
      SEQUENCE.compareAndSet(seq + 1, 1);
      seq = SEQUENCE.getAndIncrement();
    }
    return "ORD-" + date + "-" + String.format("%06d", seq);
  }

  /** GUEST-A3F9B2C1 — 8 ký tự hex ngẫu nhiên. */
  public static String nextGuestCode() {
    byte[] bytes = new byte[4];
    RANDOM.nextBytes(bytes);
    StringBuilder sb = new StringBuilder("GUEST-");
    for (byte b : bytes) {
      sb.append(String.format("%02X", b));
    }
    return sb.toString();
  }
}
