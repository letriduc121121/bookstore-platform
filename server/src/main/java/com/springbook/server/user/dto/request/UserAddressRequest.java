package com.springbook.server.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class UserAddressRequest {
  @NotBlank
  @Size(max = 100)
  private String recipientName;

  @NotBlank
  @Pattern(regexp = "[0-9+ ()-]{7,20}")
  private String phone;

  @NotBlank
  @Size(max = 20)
  private String provinceCode;

  @Size(max = 20)
  private String districtCode;

  @NotBlank
  @Size(max = 20)
  private String wardCode;

  @NotBlank
  @Size(max = 255)
  private String addressLine;

  private Boolean isDefault;
}
