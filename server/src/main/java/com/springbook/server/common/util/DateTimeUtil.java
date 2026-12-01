package com.springbook.server.common.util;

import java.time.ZoneId;

/** Hằng số và tiện ích thời gian dùng chung (múi giờ Việt Nam). */
public final class DateTimeUtil {

  public static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

  private DateTimeUtil() {}
}
