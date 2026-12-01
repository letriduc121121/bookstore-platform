package com.springbook.server.user.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PasswordRequest {
  @Size(max = 72)
  private String currentPassword;

  @NotBlank
  @Size(min = 8, max = 72)
  private String newPassword;
}
