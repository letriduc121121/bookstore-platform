package com.springbook.server.user.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.user.dto.request.PasswordRequest;
import com.springbook.server.user.dto.request.ProfileRequest;
import com.springbook.server.user.dto.response.ProfileResponse;
import com.springbook.server.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API quản lý hồ sơ và mật khẩu của người dùng hiện tại. */
@RestController
@RequestMapping("/api/v1/users/me")
@PreAuthorize("isAuthenticated()")
@RequiredArgsConstructor
public class UserController {
  private final UserService users;

  @PutMapping("/password")
  public ResponseEntity<ApiResponse<Void>> password(
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody PasswordRequest passwordRequest) {
    users.changePassword(user.id(), passwordRequest);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @GetMapping
  public ResponseEntity<ApiResponse<ProfileResponse>> get(
      @AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(users.getUserProfile(user.id())));
  }

  @PutMapping
  public ResponseEntity<ApiResponse<ProfileResponse>> update(
      @AuthenticationPrincipal CurrentUser user,
      @Valid @RequestBody ProfileRequest profileRequest) {
    return ResponseEntity.ok(ApiResponse.ok(users.updateUserProfile(user.id(), profileRequest)));
  }
}
