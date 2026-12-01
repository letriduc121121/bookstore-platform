package com.springbook.server.auth.service;

import com.springbook.server.auth.dto.*;
import com.springbook.server.common.security.CurrentUser;

public interface AuthService {
  AuthResponse login(LoginRequest loginRequest, CurrentUser currentUser);

  AuthResponse register(RegisterRequest registerRequest, CurrentUser currentUser);

  AuthResponse loginWithGoogle(GoogleLoginRequest googleLoginRequest);

  AuthResponse createGuestSession();

  void requestPasswordReset(ForgotPasswordRequest forgotPasswordRequest);

  void resetPassword(ResetPasswordRequest resetPasswordRequest);

  void logout(String sessionId);
}
