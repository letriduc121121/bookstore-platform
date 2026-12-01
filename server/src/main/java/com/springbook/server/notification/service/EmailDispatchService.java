package com.springbook.server.notification.service;

import com.springbook.server.notification.model.EmailMessage;
import com.springbook.server.notification.repository.EmailMessageRepository;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Worker gửi email SMTP bất đồng bộ cho các bản ghi đã lưu trong `email_messages`. */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailDispatchService {

  private final EmailMessageRepository emailMessages;
  private final ObjectProvider<JavaMailSender> mailSenderProvider;

  @Value("${spring.mail.username:}")
  private String mailUsername;

  @Value("${app.mail.from:no-reply@springbook.local}")
  private String mailFrom;

  @Value("${app.mail.enabled:true}")
  private boolean mailEnabled;

  @Async
  @Transactional
  public void dispatchAsync(Long emailMessageId) {
    EmailMessage msg = emailMessages.findById(emailMessageId).orElse(null);
    if (msg == null) return;

    JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
    if (!mailEnabled || mailSender == null || mailUsername == null || mailUsername.isBlank()) {
      msg.markSkipped("SMTP chưa cấu hình (MAIL_USERNAME); đã lưu trong hòm thư nội bộ.");
      return;
    }

    try {
      MimeMessage mime = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(mime, false, "UTF-8");
      String fromAddress =
          (mailFrom == null || mailFrom.isBlank() || mailFrom.endsWith(".local"))
              ? mailUsername
              : mailFrom;
      helper.setFrom(fromAddress);
      helper.setTo(msg.getRecipientEmail());
      helper.setSubject(msg.getSubject());
      helper.setText(msg.getContentHtml(), true);
      mailSender.send(mime);
      msg.markSent();
    } catch (Exception ex) {
      log.warn(
          "Không thể gửi email id={} tới {}: {}",
          emailMessageId,
          msg.getRecipientEmail(),
          ex.getMessage());
      msg.markFailed(ex.getMessage());
    }
  }
}
