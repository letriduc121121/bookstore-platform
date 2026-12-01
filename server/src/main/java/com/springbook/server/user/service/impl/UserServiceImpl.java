package com.springbook.server.user.service.impl;

import com.springbook.server.auth.repository.LoginSessionRepository;
import com.springbook.server.common.exception.AppException;
import com.springbook.server.common.exception.ErrorCode;
import com.springbook.server.common.exception.ResourceNotFoundException;
import com.springbook.server.common.security.PasswordPolicy;
import com.springbook.server.user.dto.request.PasswordRequest;
import com.springbook.server.user.dto.request.ProfileRequest;
import com.springbook.server.user.dto.response.ProfileResponse;
import com.springbook.server.user.mapper.UserMapper;
import com.springbook.server.user.model.User;
import com.springbook.server.user.repository.UserRepository;
import com.springbook.server.user.service.UserService;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {
  private final UserRepository users;
  private final PasswordEncoder passwords;
  private final LoginSessionRepository sessions;
  private final UserMapper userMapper;

  @Transactional
  public void changePassword(Long userId, PasswordRequest passwordRequest) {
    User user =
        users.findForUpdate(userId).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));
    if (passwordRequest.getCurrentPassword() != null
        && passwordRequest.getCurrentPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
      throw new AppException(ErrorCode.CURRENT_PASSWORD_INVALID_FORMAT);
    }
    if (user.getPasswordHash() != null
        && (passwordRequest.getCurrentPassword() == null
            || !passwords.matches(passwordRequest.getCurrentPassword(), user.getPasswordHash()))) {
      throw new AppException(ErrorCode.CURRENT_PASSWORD_INCORRECT);
    }
    PasswordPolicy.validate(passwordRequest.getNewPassword());
    user.changePassword(passwords.encode(passwordRequest.getNewPassword()));
    sessions.deleteForUser(userId);
  }

  public ProfileResponse getUserProfile(Long userId) {
    return userMapper.toProfileResponse(find(userId));
  }

  @Transactional
  public ProfileResponse updateUserProfile(Long userId, ProfileRequest profileRequest) {
    User user = find(userId);
    user.updateProfile(
        profileRequest.getFullName().strip(),
        profileRequest.getPhone(),
        profileRequest.getAddress());
    return userMapper.toProfileResponse(user);
  }

  private User find(Long id) {
    return users.findById(id).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));
  }
}
