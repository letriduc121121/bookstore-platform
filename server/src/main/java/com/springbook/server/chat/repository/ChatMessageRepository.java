package com.springbook.server.chat.repository;

import com.springbook.server.chat.model.ChatMessage;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

  List<ChatMessage> findByConversationIdOrderByIdAsc(Long conversationId);

  Optional<ChatMessage> findTopByConversationIdOrderByIdDesc(Long conversationId);

  boolean existsByConversationIdAndSenderIdAndClientMessageId(
      Long conversationId, Long senderId, String clientMessageId);

  Optional<ChatMessage> findByConversationIdAndSenderIdAndClientMessageId(
      Long conversationId, Long senderId, String clientMessageId);

  int countByConversationIdAndSenderIdNotAndReadFalse(Long conversationId, Long senderId);

  @Modifying
  @Query(
      "UPDATE ChatMessage m SET m.read = true WHERE m.conversation.id = :conversationId AND"
          + " m.sender.id <> :readerId AND m.read = false")
  void markAllAsRead(
      @Param("conversationId") Long conversationId, @Param("readerId") Long readerId);
}
