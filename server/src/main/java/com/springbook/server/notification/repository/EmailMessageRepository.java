package com.springbook.server.notification.repository;

import com.springbook.server.notification.model.EmailMessage;
import java.time.Instant;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmailMessageRepository extends JpaRepository<EmailMessage, Long> {

  Page<EmailMessage> findByUser_IdOrderByCreatedAtDescIdDesc(Long userId, Pageable pageable);

  Optional<EmailMessage> findByIdAndUser_Id(Long id, Long userId);

  long countByUser_IdAndReadFalse(Long userId);

  @Modifying
  @Query(
      "UPDATE EmailMessage e SET e.read = true, e.readAt = :now "
          + "WHERE e.user.id = :userId AND e.read = false")
  int markAllRead(@Param("userId") Long userId, @Param("now") Instant now);
}
