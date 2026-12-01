package com.springbook.server.user.dto.request;

import com.springbook.server.user.model.StaffPermission;
import jakarta.validation.constraints.*;
import java.util.Set;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class AccountRequest {
  @NotBlank
  @Size(max = 100)
  private String fullName;

  @NotBlank
  @Email
  @Size(max = 255)
  private String email;

  @Pattern(regexp = "^$|[0-9+ ()-]{7,20}")
  private String phone;

  @Size(max = 500)
  private String address;

  @Size(min = 8, max = 72)
  private String password;

  private Boolean active;
  private Set<@NotNull StaffPermission> permissions;
}
