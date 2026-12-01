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

/** API chat hỗ trợ dành cho nhân viên và quản trị viên. */
@RestController
@RequestMapping("/api/v1/staff/chat")
@PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'CHAT_MANAGE')")
@RequiredArgsConstructor
public class StaffChatController {

  private final ChatService chatService;

  @GetMapping("/conversations/waiting")
  public ResponseEntity<ApiResponse<List<ChatConversationResponse>>> getWaitingConversations() {
    return ResponseEntity.ok(ApiResponse.ok(chatService.getWaitingConversations()));
  }

  @GetMapping("/conversations/my")
  public ResponseEntity<ApiResponse<List<ChatConversationResponse>>> getMyConversations(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.getStaffConversations(user.id())));
  }

  @PutMapping("/conversations/{id}/claim")
  public ResponseEntity<ApiResponse<ChatConversationResponse>> claimConversation(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.claimConversation(id, user.id())));
  }

  @GetMapping("/conversations/{id}/messages")
  public ResponseEntity<ApiResponse<List<ChatMessageResponse>>> getMessages(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.getMessages(id, user.id(), true)));
  }

  @PostMapping("/conversations/{id}/messages")
  public ResponseEntity<ApiResponse<ChatMessageResponse>> sendMessage(
      @PathVariable Long id,
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody ChatMessageRequest request) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.sendMessage(id, user.id(), request)));
  }

  @PutMapping("/conversations/{id}/read")
  public ResponseEntity<ApiResponse<Void>> markAsRead(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    chatService.markAsRead(id, user.id());
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PutMapping("/conversations/{id}/close")
  public ResponseEntity<ApiResponse<ChatConversationResponse>> closeConversation(
      @PathVariable Long id, @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(chatService.closeConversation(id, user.id(), true)));
  }
}
