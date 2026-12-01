package com.springbook.server.user.service;

import com.springbook.server.user.dto.request.PasswordRequest;
import com.springbook.server.user.dto.request.ProfileRequest;
import com.springbook.server.user.dto.response.ProfileResponse;

public interface UserService {
  void changePassword(Long userId, PasswordRequest passwordRequest);

  ProfileResponse getUserProfile(Long userId);

  ProfileResponse updateUserProfile(Long userId, ProfileRequest profileRequest);
}
