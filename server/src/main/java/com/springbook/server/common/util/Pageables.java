package com.springbook.server.common.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

/** Tiện ích tạo {@link Pageable} chuẩn dùng chung giữa các Service. */
public final class Pageables {

  private Pageables() {}

  public static Pageable descById(int page, int size) {
    return descBy(page, size, "id");
  }

  public static Pageable descBy(int page, int size, String property) {
    return PageRequest.of(page, size, Sort.by(property).descending());
  }

  public static Pageable ascBy(int page, int size, String property) {
    return PageRequest.of(page, size, Sort.by(property).ascending());
  }
}
