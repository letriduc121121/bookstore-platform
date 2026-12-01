package com.springbook.server.notification.service;

import static com.springbook.server.common.util.TextUtil.escapeHtml;
import static com.springbook.server.common.util.TextUtil.formatVnd;

import com.springbook.server.order.model.*;
import com.springbook.server.user.model.User;

/** Helper dựng nội dung HTML email nhất quán theo từng sự kiện nghiệp vụ. */
public final class EmailTemplateBuilder {

  private EmailTemplateBuilder() {}

  public static String accountCreatedHtml(User user) {
    String content =
        "<p>Xin chào <strong>"
            + esc(user.getFullName())
            + "</strong>,</p><p>Tài khoản của bạn tại <strong>SpringBook</strong> đã được tạo thành"
            + " công.</p><div style=\"background:#f8fafc;border:1px solid"
            + " #e2e8f0;border-radius:8px;padding:12px 14px;margin:12px 0;\"><div><strong>Email"
            + " đăng nhập:</strong> "
            + esc(user.getEmail())
            + "</div><div><strong>Vai trò:</strong> Khách hàng</div></div><p>Bạn có thể đăng nhập"
            + " bất kỳ lúc nào để mua sách, theo dõi đơn hàng và xem thông báo tại Hòm thư của"
            + " tôi.</p>";
    return wrapHtml("Chào mừng đến với SpringBook!", content);
  }

  public static String passwordResetOtpHtml(User user, String otpCode) {
    String content =
        "<p>Xin chào <strong>"
            + esc(user.getFullName())
            + "</strong>,</p><p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản"
            + " SpringBook của bạn.</p><div style=\"background:#f8fafc;border:1px dashed"
            + " #94a3b8;border-radius:8px;padding:16px;text-align:center;margin:14px 0;\"><div"
            + " style=\"font-size:12px;color:#64748b;margin-bottom:4px;\">MÃ XÁC NHẬN OTP (Hiệu lực"
            + " 15 phút)</div><div"
            + " style=\"font-size:26px;font-weight:800;letter-spacing:6px;color:#143d34;\">"
            + esc(otpCode)
            + "</div></div><p style=\"font-size:13px;color:#64748b;\">Nếu bạn không yêu cầu đổi mật"
            + " khẩu, vui lòng bỏ qua email này.</p>";
    return wrapHtml("Yêu cầu đặt lại mật khẩu", content);
  }

  public static String orderHtml(Order order, String heading, String introHtml) {
    StringBuilder rows = new StringBuilder();
    for (OrderItem item : order.getItems()) {
      rows.append("<tr>")
          .append("<td style=\"padding:8px 10px;border-bottom:1px solid #e2e8f0;\">")
          .append(esc(item.getBookTitle()))
          .append("</td>")
          .append(
              "<td style=\"padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;\">")
          .append(item.getQuantity())
          .append("</td>")
          .append(
              "<td style=\"padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;\">")
          .append(formatVnd(item.getLineTotal()))
          .append("</td>")
          .append("</tr>");
    }
    String content =
        "<p>Xin chào <strong>"
            + esc(order.getReceiverName())
            + "</strong>,</p>"
            + "<p>"
            + introHtml
            + "</p><div style=\"background:#f8fafc;border:1px solid"
            + " #e2e8f0;border-radius:8px;padding:12px 14px;margin:12px"
            + " 0;font-size:14px;\"><div><strong>Mã đơn hàng:</strong> "
            + esc(order.getOrderCode())
            + "</div>"
            + "<div><strong>Trạng thái hiện tại:</strong> "
            + esc(statusLabel(order.getStatus()))
            + "</div>"
            + "<div><strong>Người nhận:</strong> "
            + esc(order.getReceiverName())
            + " · "
            + esc(order.getPhoneNumber())
            + "</div>"
            + "<div><strong>Địa chỉ giao:</strong> "
            + esc(order.getShippingAddress())
            + "</div>"
            + "</div>"
            + "<table style=\"width:100%;border-collapse:collapse;font-size:14px;margin-top:8px;\">"
            + "<thead><tr style=\"background:#f1f5f9;\">"
            + "<th style=\"padding:8px 10px;text-align:left;\">Sách</th>"
            + "<th style=\"padding:8px 10px;text-align:center;\">SL</th>"
            + "<th style=\"padding:8px 10px;text-align:right;\">Thành tiền</th>"
            + "</tr></thead>"
            + "<tbody>"
            + rows
            + "</tbody>"
            + "</table>"
            + "<p style=\"text-align:right;font-size:16px;margin-top:12px;\"><strong>Tổng cộng: "
            + formatVnd(order.getTotalAmount())
            + "</strong></p>";
    return wrapHtml(heading, content);
  }

  public static String statusLabel(OrderStatus status) {
    if (status == null) return "";
    return switch (status) {
      case PENDING -> "Chờ xác nhận";
      case PAID -> "Đã thanh toán";
      case CONFIRMED -> "Đã xác nhận";
      case SHIPPING -> "Đang giao hàng";
      case DELIVERED -> "Đã giao thành công";
      case CANCELLED -> "Đã hủy";
    };
  }

  private static String esc(String s) {
    return escapeHtml(s);
  }

  private static String wrapHtml(String title, String bodyHtml) {
    return "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:0"
        + " auto;color:#0f172a;line-height:1.5;\"><div"
        + " style=\"background:#143d34;color:#ffffff;padding:16px 20px;border-radius:10px"
        + " 10px 0 0;\"><h2 style=\"margin:0;font-size:18px;\">"
        + esc(title)
        + "</h2></div><div style=\"border:1px solid"
        + " #e2e8f0;border-top:none;padding:20px;border-radius:0 0 10px 10px;background:#ffffff;\">"
        + bodyHtml
        + "<hr style=\"border:none;border-top:1px solid #e2e8f0;margin:18px 0;\"/><p"
        + " style=\"font-size:12px;color:#64748b;margin:0;\">Email tự động từ hệ thống nhà sách"
        + " SpringBook.</p></div></div>";
  }
}
