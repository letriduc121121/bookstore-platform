package com.springbook.server.inventory.dto.response;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TransactionResponse {
  private final Long id;
  private final String type;
  private final int delta;
  private final int qtyBefore;
  private final int qtyAfter;
  private final int reservedDelta;
  private final Long orderId;
  private final String note;
  private final String createdBy;
  private final Instant createdAt;
}
