package com.springbook.server.user.dto.response;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserAddressResponse {
  private Long id;
  private String recipientName;
  private String phone;
  private String provinceCode;
  private String districtCode;
  private String wardCode;
  private String addressLine;
  private boolean isDefault;
  private Instant createdAt;
  private Instant updatedAt;
}
