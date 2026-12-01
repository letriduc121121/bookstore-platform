package com.springbook.server.inventory.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdjustRequest {
  @Min(0)
  private int quantity;

  @Min(0)
  private int minThreshold;

  @Size(max = 500)
  private String note;
}
