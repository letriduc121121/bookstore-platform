package com.springbook.server.inventory.dto.response;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class InventoryResponse {
  private final Long id;
  private final Long bookId;
  private final String bookTitle;
  private final String bookSku;
  private final int quantity;
  private final int reservedQuantity;
  private final int availableQuantity;
  private final int minThreshold;
  private final boolean belowThreshold;
  private final Instant updatedAt;
}
