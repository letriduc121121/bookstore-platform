package com.springbook.server.auth.service.impl;

import com.springbook.server.auth.dto.*;
import com.springbook.server.auth.model.PasswordResetToken;
import com.springbook.server.auth.repository.LoginSessionRepository;
import com.springbook.server.auth.repository.PasswordResetTokenRepository;
import com.springbook.server.auth.security.GoogleTokenVerifier;
import com.springbook.server.auth.service.AuthService;
import com.springbook.server.cart.model.Cart;
import com.springbook.server.cart.repository.CartRepository;
import com.springbook.server.chat.repository.ChatConversationRepository;
import com.springbook.server.chat.service.ChatService;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ErrorCode;
import com.springbook.server.common.security.*;
import com.springbook.server.common.util.TextUtil;
import com.springbook.server.notification.service.EmailService;
import com.springbook.server.order.repository.OrderRepository;
import com.springbook.server.user.mapper.UserMapper;
import com.springbook.server.user.model.*;
import com.springbook.server.user.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
  private static final SecureRandom OTP_RANDOM = new SecureRandom();

  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final JwtTokenService tokens;
  private final LoginSessionRepository sessions;
  private final PasswordResetTokenRepository resetTokens;
  private final GoogleTokenVerifier googleTokens;
  private final CartRepository carts;
  private final OrderRepository orders;
  private final EmailService emailService;
  private final ChatService chatService;
  private final ChatConversationRepository chatConversations;
  private final UserMapper userMapper;

  @Transactional
  public AuthResponse login(LoginRequest loginRequest, CurrentUser currentUser) {
    User user = authenticate(loginRequest);
    mergeGuestData(currentUser, user);
    return toAuthResponse(user);
  }

  @Transactional
  public AuthResponse register(RegisterRequest registerRequest, CurrentUser currentUser) {
    PasswordPolicy.validate(registerRequest.getPassword());
    String email = TextUtil.normalizeEmail(registerRequest.getEmail());
    if (users.existsByEmailIgnoreCase(email)) throw new AppException(ErrorCode.EMAIL_ALREADY_USED);
    User user =
        users.saveAndFlush(
            User.builder()
                .fullName(registerRequest.getFullName().strip())
                .email(email)
                .passwordHash(passwords.encode(registerRequest.getPassword()))
                .role(Role.CUSTOMER)
                .build());
    mergeGuestData(currentUser, user);
    emailService.sendAccountCreatedEmail(user);
    return toAuthResponse(user);
  }

  @Transactional
  public AuthResponse loginWithGoogle(GoogleLoginRequest googleLoginRequest) {
    var identity = googleTokens.verify(googleLoginRequest.getIdToken());
    User user = users.findByGoogleSubject(identity.subject()).orElse(null);
    if (user == null) {
      String email = TextUtil.normalizeEmail(identity.email());
      // Email equality alone must not grant access to an existing password account.
      if (users.existsByEmailIgnoreCase(email)) {
        throw new AppException(ErrorCode.PASSWORD_LOGIN_REQUIRED);
      }
      user = User.builder().fullName(identity.fullName()).email(email).role(Role.CUSTOMER).build();
      user.setGoogleSubject(identity.subject());
      users.saveAndFlush(user);
      emailService.sendAccountCreatedEmail(user);
    }
    checkActive(user);
    return toAuthResponse(user);
  }

  @Transactional
  public AuthResponse createGuestSession() {
    String placeholder = "guest_" + UUID.randomUUID() + "@guest.local";
    User guest =
        users.saveAndFlush(
            User.builder().fullName("Khách").email(placeholder).role(Role.GUEST).build());
    return toAuthResponse(guest);
  }

  @Transactional
  public void requestPasswordReset(ForgotPasswordRequest forgotPasswordRequest) {
    String email = TextUtil.normalizeEmail(forgotPasswordRequest.getEmail());
    User user = users.findByEmailIgnoreCase(email).orElse(null);
    if (!isPasswordResetEligible(user)) {
      return;
    }
    Instant now = Instant.now();
    resetTokens.invalidateAllForUser(user.getId(), now);
    String otp = String.format("%06d", OTP_RANDOM.nextInt(1_000_000));
    resetTokens.save(new PasswordResetToken(user, otp, now.plus(15, ChronoUnit.MINUTES)));
    emailService.sendPasswordResetEmail(user, otp);
  }

  @Transactional
  public void resetPassword(ResetPasswordRequest resetPasswordRequest) {
    PasswordPolicy.validate(resetPasswordRequest.getNewPassword());
    String email = TextUtil.normalizeEmail(resetPasswordRequest.getEmail());
    User user =
        users
            .findByEmailIgnoreCase(email)
            .filter(this::isPasswordResetEligible)
            .orElseThrow(() -> new AppException(ErrorCode.INVALID_RESET_REQUEST));

    PasswordResetToken token =
        resetTokens
            .findTopByUser_IdAndOtpCodeAndUsedAtIsNullOrderByIdDesc(
                user.getId(), resetPasswordRequest.getOtpCode().strip())
            .filter(t -> t.isValidAt(Instant.now()))
            .orElseThrow(() -> new AppException(ErrorCode.INVALID_OR_EXPIRED_OTP));

    token.markUsed();
    user.changePassword(passwords.encode(resetPasswordRequest.getNewPassword()));
    user.clearMustChangePassword();
    sessions.deleteForUser(user.getId());
  }

  @Transactional
  public void logout(String sessionId) {
    sessions.deleteSession(sessionId);
  }

  /** Chỉ chuyển dữ liệu của danh tính GUEST đã được xác thực từ token. */
  private void mergeGuestData(CurrentUser currentUser, User user) {
    if (currentUser == null || !Role.GUEST.name().equals(currentUser.role())) return;
    Long guestId = currentUser.id();
    mergeCart(guestId, user);
    chatService.mergeGuestConversations(guestId, user.getId());
    deleteGuest(guestId);
  }

  private void mergeCart(Long guestId, User real) {
    Cart guestCart = carts.findByUser_Id(guestId).orElse(null);
    if (guestCart == null || guestCart.getItems().isEmpty()) return;
    Cart realCart = carts.findByUser_Id(real.getId()).orElseGet(() -> carts.save(new Cart(real)));
    guestCart
        .getItems()
        .forEach(
            item -> {
              var existing =
                  realCart.getItems().stream()
                      .filter(i -> i.getBook().getId().equals(item.getBook().getId()))
                      .findFirst();
              if (existing.isPresent()) {
                int merged = Math.min(existing.get().getQuantity() + item.getQuantity(), 999);
                existing.get().changeQuantity(merged);
              } else {
                realCart.add(item.getBook(), item.getQuantity());
              }
            });
    carts.save(realCart);
  }

  private void deleteGuest(Long guestId) {
    sessions.deleteForUser(guestId);
    users
        .findById(guestId)
        .ifPresent(
            g -> {
              carts.findByUser_Id(guestId).ifPresent(carts::delete);
              // Giữ lại user guest nếu đã có đơn vãng lai hoặc hội thoại chat để tránh lỗi khóa
              // ngoại
              if (orders.existsByUser_Id(guestId)
                  || chatConversations.existsByCustomerId(guestId)) {
                g.delete();
              } else {
                users.delete(g);
              }
            });
  }

  private User authenticate(LoginRequest loginRequest) {
    if (loginRequest.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
      throw invalidCredentials();
    }
    User user =
        users.findForLogin(loginRequest.getEmail().strip()).orElseThrow(this::invalidCredentials);
    if (user.getPasswordHash() == null
        || !passwords.matches(loginRequest.getPassword(), user.getPasswordHash())) {
      throw invalidCredentials();
    }
    checkActive(user);
    return user;
  }

  private BadCredentialsException invalidCredentials() {
    return new BadCredentialsException("Invalid credentials");
  }

  private boolean isPasswordResetEligible(User user) {
    return user != null
        && user.getRole() != Role.GUEST
        && user.isActive()
        && user.getDeletedAt() == null;
  }

  private AuthResponse toAuthResponse(User user) {
    var token = tokens.issue(user);
    return new AuthResponse(
        token.value(), "Bearer", token.expiresIn(), userMapper.toProfileResponse(user));
  }

  private void checkActive(User user) {
    if (!user.isActive() || user.getDeletedAt() != null) {
      throw new AppException(ErrorCode.ACCOUNT_DISABLED);
    }
  }
}
