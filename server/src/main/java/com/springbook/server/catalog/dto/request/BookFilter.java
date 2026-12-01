package com.springbook.server.catalog.dto.request;

import com.springbook.server.common.util.TextUtil;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class BookFilter {
  @Size(max = 255)
  private String keyword;

  @Positive private Long categoryId;

  @DecimalMin("0.00")
  private BigDecimal minPrice;

  @DecimalMin("0.00")
  private BigDecimal maxPrice;

  @DecimalMin("0.00")
  @DecimalMax("5.00")
  private BigDecimal minRating;

  private Boolean inStock;

  @Pattern(regexp = "newest|price_asc|price_desc|rating_asc|rating_desc")
  private String sort;

  public String keywordOrEmpty() {
    return TextUtil.trimToEmpty(keyword);
  }

  public String sortOrDefault() {
    return sort == null ? "newest" : sort;
  }
}
