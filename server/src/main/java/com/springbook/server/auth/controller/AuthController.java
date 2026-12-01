package com.springbook.server.auth.controller;

import com.springbook.server.auth.dto.*;
import com.springbook.server.auth.service.AuthService;
import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API xác thực, đăng ký và quản lý phiên đăng nhập. */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {
  private final AuthService auth;

  @PostMapping("/login")
  public ResponseEntity<ApiResponse<AuthResponse>> login(
      @AuthenticationPrincipal CurrentUser currentUser,
      @Valid @RequestBody LoginRequest loginRequest) {
    return ResponseEntity.ok(ApiResponse.ok(auth.login(loginRequest, currentUser)));
  }

  @PostMapping("/register")
  public ResponseEntity<ApiResponse<AuthResponse>> register(
      @AuthenticationPrincipal CurrentUser currentUser,
      @Valid @RequestBody RegisterRequest registerRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(auth.register(registerRequest, currentUser)));
  }

  @PostMapping("/google")
  public ResponseEntity<ApiResponse<AuthResponse>> google(
      @Valid @RequestBody GoogleLoginRequest googleLoginRequest) {
    return ResponseEntity.ok(ApiResponse.ok(auth.loginWithGoogle(googleLoginRequest)));
  }

  @PostMapping("/guest")
  public ResponseEntity<ApiResponse<AuthResponse>> guest() {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(auth.createGuestSession()));
  }

  @PostMapping("/forgot-password")
  public ResponseEntity<ApiResponse<Void>> forgotPassword(
      @Valid @RequestBody ForgotPasswordRequest forgotPasswordRequest) {
    auth.requestPasswordReset(forgotPasswordRequest);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PostMapping("/reset-password")
  public ResponseEntity<ApiResponse<Void>> resetPassword(
      @Valid @RequestBody ResetPasswordRequest resetPasswordRequest) {
    auth.resetPassword(resetPasswordRequest);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }

  @PostMapping("/logout")
  public ResponseEntity<ApiResponse<Void>> logout(@AuthenticationPrincipal CurrentUser user) {
    auth.logout(user.sessionId());
    return ResponseEntity.ok(ApiResponse.ok(null));
  }
}
