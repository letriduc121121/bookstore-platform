package com.springbook.server.chat.mapper;

import com.springbook.server.chat.dto.ChatConversationResponse;
import com.springbook.server.chat.dto.ChatMessageResponse;
import com.springbook.server.chat.model.ChatConversation;
import com.springbook.server.chat.model.ChatMessage;
import org.springframework.stereotype.Component;

/** Chuyển model chat sang response DTO. DTO không chứa logic mapping. */
@Component
public class ChatMapper {
  public ChatMessageResponse toMessageResponse(ChatMessage message) {
    if (message == null) return null;
    var sender = message.getSender();
    return ChatMessageResponse.builder()
        .id(message.getId())
        .conversationId(message.getConversation().getId())
        .senderId(sender != null ? sender.getId() : null)
        .senderName(sender != null ? sender.getFullName() : null)
        .senderRole(sender != null && sender.getRole() != null ? sender.getRole().name() : null)
        .clientMessageId(message.getClientMessageId())
        .content(message.getContent())
        .read(message.isRead())
        .createdAt(message.getCreatedAt())
        .build();
  }

  public ChatConversationResponse toConversationResponse(
      ChatConversation conversation, int unreadCount, ChatMessageResponse lastMessage) {
    var customer = conversation.getCustomer();
    var staff = conversation.getStaff();
    return ChatConversationResponse.builder()
        .id(conversation.getId())
        .customerId(customer != null ? customer.getId() : null)
        .customerName(customer != null ? customer.getFullName() : null)
        .customerEmail(customer != null ? customer.getEmail() : null)
        .customerRole(
            customer != null && customer.getRole() != null ? customer.getRole().name() : null)
        .staffId(staff != null ? staff.getId() : null)
        .staffName(staff != null ? staff.getFullName() : null)
        .status(conversation.getStatus() != null ? conversation.getStatus().name() : null)
        .unreadCount(unreadCount)
        .lastMessage(lastMessage)
        .createdAt(conversation.getCreatedAt())
        .updatedAt(conversation.getUpdatedAt())
        .build();
  }
}
