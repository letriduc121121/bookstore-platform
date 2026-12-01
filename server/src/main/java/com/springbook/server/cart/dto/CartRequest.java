package com.springbook.server.cart.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartRequest {
  @NotNull @Positive private Long bookId;

  @NotNull
  @Min(1)
  @Max(999)
  private Integer quantity;
}
