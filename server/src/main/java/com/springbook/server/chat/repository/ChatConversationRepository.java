package com.springbook.server.chat.repository;

import com.springbook.server.chat.model.ChatConversation;
import com.springbook.server.chat.model.ChatConversationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ChatConversationRepository extends JpaRepository<ChatConversation, Long> {

  Optional<ChatConversation> findByCustomerIdAndStatus(
      Long customerId, ChatConversationStatus status);

  List<ChatConversation> findByStatusOrderByUpdatedAtDesc(ChatConversationStatus status);

  List<ChatConversation> findByStaffIdAndStatusOrderByUpdatedAtDesc(
      Long staffId, ChatConversationStatus status);

  List<ChatConversation> findByCustomerIdOrderByUpdatedAtDesc(Long customerId);

  @Query(
      "SELECT c FROM ChatConversation c WHERE c.staff IS NULL AND c.status = :status ORDER BY"
          + " c.updatedAt ASC")
  List<ChatConversation> findWaitingConversations(@Param("status") ChatConversationStatus status);

  boolean existsByCustomerId(Long customerId);
}
