package com.springbook.server.inventory.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImportStockRequest {
  @NotEmpty
  @Size(max = 100)
  private List<@Valid ImportStockItem> items;

  @Size(max = 500)
  private String note;
}
