package com.springbook.server.notification.mapper;

import com.springbook.server.notification.dto.EmailDto.EmailResponse;
import com.springbook.server.notification.model.EmailMessage;
import org.springframework.stereotype.Component;

@Component
public class EmailMapper {
  public EmailResponse toResponse(EmailMessage message) {
    return EmailResponse.builder()
        .id(message.getId())
        .orderId(message.getOrder() == null ? null : message.getOrder().getId())
        .orderCode(message.getOrderCode())
        .recipientEmail(message.getRecipientEmail())
        .eventType(message.getEventType().name())
        .subject(message.getSubject())
        .contentHtml(message.getContentHtml())
        .deliveryStatus(message.getDeliveryStatus().name())
        .errorMessage(message.getErrorMessage())
        .read(message.isRead())
        .sentAt(message.getSentAt())
        .readAt(message.getReadAt())
        .createdAt(message.getCreatedAt())
        .build();
  }
}
