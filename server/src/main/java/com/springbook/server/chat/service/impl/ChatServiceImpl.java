package com.springbook.server.chat.service.impl;

import com.springbook.server.chat.dto.ChatConversationResponse;
import com.springbook.server.chat.dto.ChatMessageRequest;
import com.springbook.server.chat.dto.ChatMessageResponse;
import com.springbook.server.chat.mapper.ChatMapper;
import com.springbook.server.chat.model.ChatConversation;
import com.springbook.server.chat.model.ChatConversationStatus;
import com.springbook.server.chat.model.ChatMessage;
import com.springbook.server.chat.repository.ChatConversationRepository;
import com.springbook.server.chat.repository.ChatMessageRepository;
import com.springbook.server.chat.service.ChatAccessPolicy;
import com.springbook.server.chat.service.ChatService;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ResourceNotFoundException;
import com.springbook.server.common.util.RealtimeTopics;
import com.springbook.server.user.model.User;
import com.springbook.server.user.repository.UserRepository;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

  private final ChatConversationRepository conversations;
  private final ChatMessageRepository messages;
  private final UserRepository users;
  private final ChatAccessPolicy accessPolicy;
  private final ChatMapper chatMapper;
  private final SimpMessagingTemplate messagingTemplate;

  @Override
  @Transactional
  public ChatConversationResponse getOrCreateCustomerConversation(Long customerId) {
    User customer = findUserOrThrow(customerId);

    ChatConversation conversation =
        conversations
            .findByCustomerIdAndStatus(customerId, ChatConversationStatus.OPEN)
            .orElseGet(
                () -> {
                  ChatConversation newConv =
                      ChatConversation.builder()
                          .customer(customer)
                          .status(ChatConversationStatus.OPEN)
                          .build();
                  ChatConversation saved = conversations.save(newConv);
                  notifyStaffAboutNewConversation(saved);
                  return saved;
                });

    return toConversationResponse(conversation, customerId);
  }

  @Override
  @Transactional
  public ChatMessageResponse sendMessage(
      Long conversationId, Long senderId, ChatMessageRequest request) {
    ChatConversation conversation = findConversationOrThrow(conversationId);
    User sender = findUserOrThrow(senderId);

    // Kiểm tra quyền gửi tin nhắn vào cuộc hội thoại
    boolean isStaff = accessPolicy.isStaff(sender);
    if (!isStaff) accessPolicy.assertCustomerCanAccess(conversation, senderId);
    else accessPolicy.assertStaffCanAccess(conversation, sender);

    if (!conversation.isOpen()) {
      throw new AppException(HttpStatus.BAD_REQUEST, "Cuộc hội thoại đã kết thúc");
    }

    String clientMsgId =
        (request.getClientMessageId() != null && !request.getClientMessageId().isBlank())
            ? request.getClientMessageId().strip()
            : UUID.randomUUID().toString();

    // Idempotency: tránh gửi trùng lặp tin nhắn
    var existingMsg =
        messages.findByConversationIdAndSenderIdAndClientMessageId(
            conversationId, senderId, clientMsgId);
    if (existingMsg.isPresent()) {
      return chatMapper.toMessageResponse(existingMsg.get());
    }

    ChatMessage message =
        ChatMessage.builder()
            .conversation(conversation)
            .sender(sender)
            .clientMessageId(clientMsgId)
            .content(request.getContent().strip())
            .read(false)
            .createdAt(Instant.now())
            .build();

    ChatMessage saved = messages.save(message);

    // Kích hoạt cập nhật version và updated_at của conversation
    conversations.save(conversation);

    ChatMessageResponse response = chatMapper.toMessageResponse(saved);

    // Broadcast realtime qua WebSocket tới phòng chat cụ thể
    messagingTemplate.convertAndSend(RealtimeTopics.chatConversation(conversationId), response);

    // Bắn thông báo cập nhật danh sách hội thoại cho staff
    messagingTemplate.convertAndSend(
        RealtimeTopics.CHAT_STAFF_UPDATES, toConversationResponse(conversation, senderId));

    return response;
  }

  @Override
  @Transactional(readOnly = true)
  public List<ChatMessageResponse> getMessages(Long conversationId, Long userId, boolean isStaff) {
    ChatConversation conversation = findConversationOrThrow(conversationId);

    if (!isStaff) accessPolicy.assertCustomerCanAccess(conversation, userId);
    else accessPolicy.assertStaffCanAccess(conversation, findUserOrThrow(userId));

    return messages.findByConversationIdOrderByIdAsc(conversationId).stream()
        .map(chatMapper::toMessageResponse)
        .toList();
  }

  @Override
  @Transactional
  public ChatConversationResponse claimConversation(Long conversationId, Long staffId) {
    ChatConversation conversation = findConversationOrThrow(conversationId);
    User staff = findUserOrThrow(staffId);

    if (!conversation.isOpen()) {
      throw new AppException(HttpStatus.BAD_REQUEST, "Cuộc hội thoại đã đóng, không thể tiếp nhận");
    }

    accessPolicy.assertStaffCanClaim(conversation, staff);

    conversation.assignStaff(staff);
    ChatConversation saved = conversations.save(conversation);

    ChatConversationResponse response = toConversationResponse(saved, staffId);

    // Gửi thông báo realtime đến khách và staff
    messagingTemplate.convertAndSend(RealtimeTopics.chatConversation(conversationId), response);
    messagingTemplate.convertAndSend(RealtimeTopics.CHAT_STAFF_UPDATES, response);

    return response;
  }

  @Override
  @Transactional
  public ChatConversationResponse closeConversation(
      Long conversationId, Long userId, boolean isStaff) {
    ChatConversation conversation = findConversationOrThrow(conversationId);

    if (!isStaff) accessPolicy.assertCustomerCanAccess(conversation, userId);
    else accessPolicy.assertStaffCanAccess(conversation, findUserOrThrow(userId));

    conversation.close();
    ChatConversation saved = conversations.save(conversation);

    ChatConversationResponse response = toConversationResponse(saved, userId);

    // Thông báo kết thúc hội thoại qua WebSocket
    messagingTemplate.convertAndSend(RealtimeTopics.chatConversation(conversationId), response);
    messagingTemplate.convertAndSend(RealtimeTopics.CHAT_STAFF_UPDATES, response);

    return response;
  }

  @Override
  @Transactional(readOnly = true)
  public List<ChatConversationResponse> getWaitingConversations() {
    return conversations.findWaitingConversations(ChatConversationStatus.OPEN).stream()
        .map(c -> toConversationResponse(c, null))
        .toList();
  }

  @Override
  @Transactional(readOnly = true)
  public List<ChatConversationResponse> getStaffConversations(Long staffId) {
    return conversations
        .findByStaffIdAndStatusOrderByUpdatedAtDesc(staffId, ChatConversationStatus.OPEN)
        .stream()
        .map(c -> toConversationResponse(c, staffId))
        .toList();
  }

  @Override
  @Transactional
  public void markAsRead(Long conversationId, Long readerId) {
    ChatConversation conversation = findConversationOrThrow(conversationId);
    User reader = findUserOrThrow(readerId);
    if (!accessPolicy.isStaff(reader)) accessPolicy.assertCustomerCanAccess(conversation, readerId);
    else accessPolicy.assertStaffCanAccess(conversation, reader);
    messages.markAllAsRead(conversationId, readerId);
  }

  @Override
  @Transactional
  public void mergeGuestConversations(Long guestId, Long realUserId) {
    User realUser = findUserOrThrow(realUserId);
    conversations
        .findByCustomerIdAndStatus(guestId, ChatConversationStatus.OPEN)
        .ifPresent(
            guestConv -> {
              // Nếu realUser chưa có hội thoại OPEN thì chuyển hội thoại của guest sang realUser
              var realOpenConv =
                  conversations.findByCustomerIdAndStatus(realUserId, ChatConversationStatus.OPEN);
              if (realOpenConv.isEmpty()) {
                guestConv.transferCustomer(realUser);
                conversations.save(guestConv);
              } else {
                // Nếu realUser đã có hội thoại OPEN thì đóng hội thoại cũ của guest
                guestConv.close();
                conversations.save(guestConv);
              }
            });
  }

  private ChatConversation findConversationOrThrow(Long id) {
    return conversations
        .findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Cuộc trò chuyện ID " + id));
  }

  private User findUserOrThrow(Long id) {
    return users
        .findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Người dùng ID " + id));
  }

  private ChatConversationResponse toConversationResponse(
      ChatConversation conversation, Long currentUserId) {
    int unreadCount = 0;
    if (currentUserId != null) {
      unreadCount =
          messages.countByConversationIdAndSenderIdNotAndReadFalse(
              conversation.getId(), currentUserId);
    }
    var lastMsg =
        messages
            .findTopByConversationIdOrderByIdDesc(conversation.getId())
            .map(chatMapper::toMessageResponse)
            .orElse(null);

    return chatMapper.toConversationResponse(conversation, unreadCount, lastMsg);
  }

  private void notifyStaffAboutNewConversation(ChatConversation conversation) {
    try {
      ChatConversationResponse res = toConversationResponse(conversation, null);
      messagingTemplate.convertAndSend(RealtimeTopics.CHAT_STAFF_UPDATES, res);
    } catch (Exception e) {
      log.warn("Không thể gửi thông báo WebSocket cuộc hội thoại mới: {}", e.getMessage());
    }
  }
}
