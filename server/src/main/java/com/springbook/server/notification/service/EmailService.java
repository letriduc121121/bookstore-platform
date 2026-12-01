package com.springbook.server.notification.service;

import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.notification.dto.EmailDto.*;
import com.springbook.server.order.model.Order;
import com.springbook.server.order.model.OrderStatus;
import com.springbook.server.user.model.User;

public interface EmailService {

  void sendAccountCreatedEmail(User user);

  void sendPasswordResetEmail(User user, String otpCode);

  void sendOrderCreatedEmail(Order order);

  void sendOrderStatusChangedEmail(Order order, OrderStatus newStatus);

  PageResponse<EmailResponse> listInboxEmails(Long userId, int page, int size);

  UnreadCountResponse countUnreadEmails(Long userId);

  EmailResponse markEmailAsRead(Long userId, Long emailId);

  UnreadCountResponse markAllEmailsAsRead(Long userId);
}
