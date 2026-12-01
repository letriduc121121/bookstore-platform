package com.springbook.server.notification.service.impl;

import static com.springbook.server.common.util.TextUtil.escapeHtml;
import static com.springbook.server.notification.service.EmailTemplateBuilder.statusLabel;

import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.ResourceNotFoundException;
import com.springbook.server.notification.dto.EmailDto.*;
import com.springbook.server.notification.mapper.EmailMapper;
import com.springbook.server.notification.model.*;
import com.springbook.server.notification.repository.EmailMessageRepository;
import com.springbook.server.notification.service.EmailDispatchService;
import com.springbook.server.notification.service.EmailService;
import com.springbook.server.notification.service.EmailTemplateBuilder;
import com.springbook.server.notification.service.EmailTemplateService;
import com.springbook.server.order.model.*;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.model.User;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EmailServiceImpl implements EmailService {

  private final EmailMessageRepository emails;
  private final EmailDispatchService dispatcher;
  private final EmailTemplateService templateService;
  private final EmailMapper emailMapper;

  @Override
  @Transactional
  public void sendAccountCreatedEmail(User user) {
    if (isInvalidUserTarget(user)) return;
    enqueue(
        user,
        null,
        user.getEmail(),
        EmailEventType.ACCOUNT_CREATED,
        "[SpringBook] Chào mừng " + user.getFullName() + " - Tạo tài khoản thành công",
        EmailTemplateBuilder.accountCreatedHtml(user));
  }

  @Override
  @Transactional
  public void sendPasswordResetEmail(User user, String otpCode) {
    if (isInvalidUserTarget(user)) return;
    enqueue(
        user,
        null,
        user.getEmail(),
        EmailEventType.PASSWORD_RESET,
        "[SpringBook] Mã OTP đặt lại mật khẩu của bạn",
        EmailTemplateBuilder.passwordResetOtpHtml(user, otpCode));
  }

  @Override
  @Transactional
  public void sendOrderCreatedEmail(Order order) {
    if (order == null || order.getContactEmail() == null || order.getContactEmail().isBlank())
      return;
    String intro =
        "Cảm ơn bạn đã đặt sách tại SpringBook. Đơn hàng của bạn đang ở trạng thái <strong>"
            + escapeHtml(statusLabel(order.getStatus()))
            + "</strong>.";
    enqueue(
        order.getUser(),
        order,
        order.getContactEmail(),
        EmailEventType.ORDER_CREATED,
        "[SpringBook] Đặt hàng thành công #" + order.getOrderCode(),
        templateService.renderOrderEmail(
            order, "Đặt hàng thành công #" + order.getOrderCode(), intro));
  }

  @Override
  @Transactional
  public void sendOrderStatusChangedEmail(Order order, OrderStatus newStatus) {
    if (order == null
        || newStatus == null
        || order.getContactEmail() == null
        || order.getContactEmail().isBlank()) {
      return;
    }
    EmailEventType eventType = mapEventType(newStatus);
    if (eventType == null) return;

    String subject =
        "[SpringBook] Đơn hàng #" + order.getOrderCode() + " - " + statusLabel(newStatus);
    String body =
        templateService.renderOrderEmail(
            order,
            "Cập nhật đơn hàng #" + order.getOrderCode(),
            buildStatusIntro(order.getOrderCode(), newStatus));
    enqueue(order.getUser(), order, order.getContactEmail(), eventType, subject, body);
  }

  @Override
  public PageResponse<EmailResponse> listInboxEmails(Long userId, int page, int size) {
    return PageResponse.from(
        emails
            .findByUser_IdOrderByCreatedAtDescIdDesc(userId, PageRequest.of(page, size))
            .map(emailMapper::toResponse));
  }

  @Override
  public UnreadCountResponse countUnreadEmails(Long userId) {
    return new UnreadCountResponse(emails.countByUser_IdAndReadFalse(userId));
  }

  @Override
  @Transactional
  public EmailResponse markEmailAsRead(Long userId, Long emailId) {
    EmailMessage msg =
        emails
            .findByIdAndUser_Id(emailId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Email thông báo"));
    msg.markRead();
    return emailMapper.toResponse(msg);
  }

  @Override
  @Transactional
  public UnreadCountResponse markAllEmailsAsRead(Long userId) {
    emails.markAllRead(userId, Instant.now());
    return new UnreadCountResponse(0);
  }

  // ── private helpers ──────────────────────────────────────────────────────

  private void enqueue(
      User user,
      Order order,
      String recipientEmail,
      EmailEventType eventType,
      String subject,
      String html) {
    EmailMessage saved =
        emails.saveAndFlush(
            EmailMessage.builder()
                .user(user)
                .order(order)
                .recipientEmail(recipientEmail)
                .eventType(eventType)
                .subject(subject)
                .contentHtml(html)
                .build());
    Long id = saved.getId();
    if (TransactionSynchronizationManager.isSynchronizationActive()) {
      TransactionSynchronizationManager.registerSynchronization(
          new TransactionSynchronization() {
            @Override
            public void afterCommit() {
              dispatcher.dispatchAsync(id);
            }
          });
    } else {
      dispatcher.dispatchAsync(id);
    }
  }

  private static boolean isInvalidUserTarget(User user) {
    return user == null
        || user.getRole() == Role.GUEST
        || user.getEmail() == null
        || user.getEmail().isBlank();
  }

  private static EmailEventType mapEventType(OrderStatus status) {
    return switch (status) {
      case PAID -> EmailEventType.ORDER_PAID;
      case CONFIRMED -> EmailEventType.ORDER_CONFIRMED;
      case SHIPPING -> EmailEventType.ORDER_SHIPPING;
      case DELIVERED -> EmailEventType.ORDER_DELIVERED;
      case CANCELLED -> EmailEventType.ORDER_CANCELLED;
      default -> null;
    };
  }

  private static String buildStatusIntro(String orderCode, OrderStatus status) {
    String code = "<strong>#" + escapeHtml(orderCode) + "</strong>";
    return switch (status) {
      case PAID -> "Chúng tôi đã ghi nhận thanh toán thành công cho đơn hàng " + code + ".";
      case CONFIRMED -> "Đơn hàng " + code + " của bạn đã được xác nhận và đang chuẩn bị đóng gói.";
      case SHIPPING -> "Đơn hàng " + code + " đang được giao đến địa chỉ của bạn.";
      case DELIVERED ->
          "Đơn hàng " + code + " đã được giao thành công. Cảm ơn bạn đã ủng hộ SpringBook!";
      case CANCELLED -> "Đơn hàng " + code + " đã được hủy thành công.";
      default -> "";
    };
  }
}
