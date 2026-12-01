package com.springbook.server.chat.controller;

import com.springbook.server.chat.dto.ChatConversationResponse;
import com.springbook.server.chat.dto.ChatMessageRequest;
import com.springbook.server.chat.dto.ChatMessageResponse;
import com.springbook.server.chat.service.ChatService;
import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API chat hỗ trợ dành cho khách hàng và khách vãng lai. */
@RestController
@RequestMapping("/api/v1/chat")
@PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
@RequiredArgsConstructor
public class CustomerChatController {

  private final ChatService chatService;

  @GetMapping("/conversation")
  public ResponseEntity<ApiResponse<ChatConversationResponse>> getOrCreateConversation(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(
        ApiResponse.ok(chatService.getOrCreateCustomerConversation(user.id())));
  }

  @GetMapping("/conversation/{id}/messages")
  public ResponseEntity<ApiResponse<List<ChatMessageResponse>>> getMessages(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.getMessages(id, user.id(), false)));
  }

  @PostMapping("/conversation/{id}/messages")
  public ResponseEntity<ApiResponse<ChatMessageResponse>> sendMessage(
      @PathVariable Long id,
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody ChatMessageRequest request) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.sendMessage(id, user.id(), request)));
  }

  @PutMapping("/conversation/{id}/read")
  public ResponseEntity<ApiResponse<Void>> markAsRead(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    chatService.markAsRead(id, user.id());
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PutMapping("/conversation/{id}/close")
  public ResponseEntity<ApiResponse<ChatConversationResponse>> closeConversation(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.closeConversation(id, user.id(), false)));
  }
}
