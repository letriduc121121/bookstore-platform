package com.springbook.server.chat.model;

import com.springbook.server.common.model.TimestampedEntity;
import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Entity
@Table(name = "chat_conversations")
public class ChatConversation extends TimestampedEntity {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "customer_id", nullable = false)
  private User customer;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "staff_id")
  private User staff;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  @Builder.Default
  private ChatConversationStatus status = ChatConversationStatus.OPEN;

  @Version
  @Column(nullable = false)
  @Builder.Default
  private int version = 0;

  public void assignStaff(User staffUser) {
    this.staff = staffUser;
  }

  public void close() {
    this.status = ChatConversationStatus.CLOSED;
  }

  public void transferCustomer(User newCustomer) {
    this.customer = newCustomer;
  }

  public boolean isOpen() {
    return this.status == ChatConversationStatus.OPEN;
  }
}
