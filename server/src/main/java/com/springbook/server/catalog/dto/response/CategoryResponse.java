package com.springbook.server.catalog.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CategoryResponse {
  private final Long id;
  private final String name;
  private final String description;
  private final boolean active;
}
