package com.springbook.server.chat.service;

import com.springbook.server.chat.dto.ChatConversationResponse;
import com.springbook.server.chat.dto.ChatMessageRequest;
import com.springbook.server.chat.dto.ChatMessageResponse;
import java.util.List;

public interface ChatService {

  ChatConversationResponse getOrCreateCustomerConversation(Long customerId);

  ChatMessageResponse sendMessage(Long conversationId, Long senderId, ChatMessageRequest request);

  List<ChatMessageResponse> getMessages(Long conversationId, Long userId, boolean isStaff);

  ChatConversationResponse claimConversation(Long conversationId, Long staffId);

  ChatConversationResponse closeConversation(Long conversationId, Long userId, boolean isStaff);

  List<ChatConversationResponse> getWaitingConversations();

  List<ChatConversationResponse> getStaffConversations(Long staffId);

  void markAsRead(Long conversationId, Long readerId);

  void mergeGuestConversations(Long guestId, Long realUserId);
}
