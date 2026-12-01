package com.springbook.server.user.mapper;

import com.springbook.server.user.dto.response.AccountResponse;
import com.springbook.server.user.dto.response.ProfileResponse;
import com.springbook.server.user.dto.response.UserAddressResponse;
import com.springbook.server.user.model.User;
import com.springbook.server.user.model.UserAddress;
import java.util.Set;
import org.springframework.stereotype.Component;

/** Chuyển đổi model người dùng sang response DTO của API. */
@Component
public class UserMapper {

  public ProfileResponse toProfileResponse(User user) {
    return ProfileResponse.builder()
        .id(user.getId())
        .fullName(user.getFullName())
        .email(user.getEmail())
        .phone(user.getPhone())
        .avatarUrl(user.getAvatarUrl())
        .gender(user.getGender())
        .dateOfBirth(user.getDateOfBirth())
        .loyaltyPoints(user.getLoyaltyPoints())
        .emailVerifiedAt(user.getEmailVerifiedAt())
        .mustChangePassword(user.isMustChangePassword())
        .role(user.getRole())
        .permissions(Set.copyOf(user.getPermissions()))
        .hasPassword(user.getPasswordHash() != null)
        .build();
  }

  public AccountResponse toAccountResponse(User user) {
    return new AccountResponse(
        user.getId(),
        user.getFullName(),
        user.getEmail(),
        user.getPhone(),
        null,
        user.getAvatarUrl(),
        user.getGender(),
        user.getDateOfBirth(),
        user.getLoyaltyPoints(),
        user.getEmailVerifiedAt(),
        user.isMustChangePassword(),
        user.getRole(),
        user.isActive(),
        Set.copyOf(user.getPermissions()),
        user.getCreatedAt());
  }

  public UserAddressResponse toAddressResponse(UserAddress address) {
    return new UserAddressResponse(
        address.getId(),
        address.getRecipientName(),
        address.getPhone(),
        address.getProvinceCode(),
        address.getDistrictCode(),
        address.getWardCode(),
        address.getAddressLine(),
        address.isDefault(),
        address.getCreatedAt(),
        address.getUpdatedAt());
  }
}
