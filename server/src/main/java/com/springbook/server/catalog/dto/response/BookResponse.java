package com.springbook.server.catalog.dto.response;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookResponse {
  private Long id;
  private String sku;
  private String isbn;
  private String slug;
  private int version;
  private String title;
  private String authorName;
  private String description;
  private BigDecimal price;
  private BigDecimal oldPrice;
  private int stock;
  private String coverUrl;
  private boolean active;
  private Set<Long> categoryIds;
  private List<CategoryResponse> categories;
  private String publisherName;
  private Integer publishedYear;
  private Integer pageCount;
  private String language;
  private List<String> images;
  private BigDecimal averageRating;
  private int ratingCount;
}
