package com.springbook.server.catalog.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CategoryRequest {
  @NotBlank
  @Size(max = 150)
  private String name;

  @Size(max = 500)
  private String description;

  private Boolean active;
}
