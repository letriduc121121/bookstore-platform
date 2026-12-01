package com.springbook.server.auth.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
  @JsonAlias({"username", "identifier"})
  @NotBlank
  @Email
  private String email;

  @NotBlank
  @Size(max = 72)
  private String password;
}
