package com.springbook.server.common.util;

/** Các destination WebSocket dùng chung trong hệ thống. */
public final class RealtimeTopics {
  private RealtimeTopics() {}

  public static String chatConversation(Long conversationId) {
    return "/topic/chat.conversations." + conversationId;
  }

  public static final String CHAT_STAFF_UPDATES = "/topic/chat.staff.updates";
}
