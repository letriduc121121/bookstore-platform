package com.springbook.server.notification.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.notification.dto.EmailDto.*;
import com.springbook.server.notification.service.EmailService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API quản lý hộp thư thông báo cá nhân của người dùng. */
@RestController
@RequestMapping("/api/v1/users/me/emails")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class UserEmailController {

  private final EmailService emails;

  @GetMapping
  public ResponseEntity<ApiResponse<PageResponse<EmailResponse>>> list(
      @AuthenticationPrincipal CurrentUser user,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(emails.listInboxEmails(user.id(), page, size)));
  }

  @GetMapping("/unread-count")
  public ResponseEntity<ApiResponse<UnreadCountResponse>> unreadCount(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(emails.countUnreadEmails(user.id())));
  }

  @PutMapping("/{id}/read")
  public ResponseEntity<ApiResponse<EmailResponse>> markRead(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(emails.markEmailAsRead(user.id(), id)));
  }

  @PutMapping("/read-all")
  public ResponseEntity<ApiResponse<UnreadCountResponse>> markAllRead(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(emails.markAllEmailsAsRead(user.id())));
  }
}
