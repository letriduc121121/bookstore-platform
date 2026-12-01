package com.springbook.server.catalog.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class BookRequest {
  @NotBlank
  @Size(max = 40)
  private String sku;

  @NotBlank
  @Size(max = 255)
  private String title;

  @NotBlank
  @Size(max = 200)
  private String authorName;

  @Size(max = 5000)
  private String description;

  @NotNull
  @DecimalMin("0.00")
  @Digits(integer = 13, fraction = 2)
  private BigDecimal price;

  @Size(max = 500)
  private String coverUrl;

  @NotEmpty
  @Size(max = 20)
  private Set<@NotNull @Positive Long> categoryIds = new LinkedHashSet<>();

  @Size(max = 200)
  private String publisherName;

  @Min(1000)
  @Max(9999)
  private Integer publishedYear;

  @Positive
  private Integer pageCount;

  @NotBlank
  @Size(max = 30)
  private String language;

  @DecimalMin("0.00")
  @Digits(integer = 13, fraction = 2)
  private BigDecimal oldPrice;

  @Size(max = 20)
  private List<@NotBlank @Size(max = 500) String> images;

  @Size(max = 20)
  private String isbn;

  private Boolean active;
}
