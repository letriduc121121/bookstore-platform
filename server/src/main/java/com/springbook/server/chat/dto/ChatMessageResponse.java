package com.springbook.server.chat.dto;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ChatMessageResponse {
  private Long id;
  private Long conversationId;
  private Long senderId;
  private String senderName;
  private String senderRole;
  private String clientMessageId;
  private String content;
  private boolean read;
  private Instant createdAt;
}
