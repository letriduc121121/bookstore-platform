package com.springbook.server.notification.dto;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

public class EmailDto {

  @Getter
  @Builder
  @AllArgsConstructor
  public static class EmailResponse {
    private final Long id;
    private final Long orderId;
    private final String orderCode;
    private final String recipientEmail;
    private final String eventType;
    private final String subject;
    private final String contentHtml;
    private final String deliveryStatus;
    private final String errorMessage;
    private final boolean read;
    private final Instant sentAt;
    private final Instant readAt;
    private final Instant createdAt;
  }

  @Getter
  @AllArgsConstructor
  public static class UnreadCountResponse {
    private final long unreadCount;
  }
}
