package com.springbook.server.user.dto.request;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class StatusUpdateRequest {
  private Boolean active;
  private String status;
  private String reason;

  public StatusUpdateRequest(Boolean active, String status, String reason) {
    this.active = active;
    this.status = status;
    this.reason = reason;
  }

  public boolean resolveActive() {
    if (active != null) return active;
    if (status != null) return "ACTIVE".equalsIgnoreCase(status);
    return true;
  }
}
