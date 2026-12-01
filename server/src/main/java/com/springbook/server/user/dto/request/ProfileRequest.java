package com.springbook.server.user.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ProfileRequest {
  @NotBlank
  @Size(max = 100)
  private String fullName;

  @Pattern(regexp = "[0-9+ ()-]{7,20}")
  private String phone;

  @Size(max = 500)
  private String address;
}
