package com.springbook.server.user.dto.response;

import com.springbook.server.user.model.Role;
import com.springbook.server.user.model.StaffPermission;
import com.springbook.server.user.model.User;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Set;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ProfileResponse {
  private Long id;
  private String fullName;
  private String email;
  private String phone;
  private String address;
  private String avatarUrl;
  private User.Gender gender;
  private LocalDate dateOfBirth;
  private long loyaltyPoints;
  private Instant emailVerifiedAt;
  private boolean mustChangePassword;
  private Role role;
  private Set<StaffPermission> permissions;
  private boolean hasPassword;
}
