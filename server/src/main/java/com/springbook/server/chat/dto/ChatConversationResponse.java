package com.springbook.server.chat.dto;

import java.time.Instant;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ChatConversationResponse {
  private Long id;
  private Long customerId;
  private String customerName;
  private String customerEmail;
  private String customerRole;
  private Long staffId;
  private String staffName;
  private String status;
  private int unreadCount;
  private ChatMessageResponse lastMessage;
  private Instant createdAt;
  private Instant updatedAt;
}
