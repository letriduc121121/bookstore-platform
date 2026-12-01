package com.springbook.server.user.dto.request;

import com.springbook.server.user.model.StaffPermission;
import jakarta.validation.constraints.*;
import java.util.Set;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PermissionsRequest {
  @NotNull private Set<@NotNull StaffPermission> permissions;
}
