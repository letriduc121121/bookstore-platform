package com.springbook.server.inventory.mapper;

import com.springbook.server.inventory.dto.response.InventoryResponse;
import com.springbook.server.inventory.dto.response.TransactionResponse;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.model.InventoryTransaction;
import org.springframework.stereotype.Component;

/** Chuyển đổi model tồn kho sang response DTO của API. */
@Component
public class InventoryMapper {

  public InventoryResponse toInventoryResponse(Inventory inventory) {
    return new InventoryResponse(
        inventory.getId(),
        inventory.getBook().getId(),
        inventory.getBook().getTitle(),
        inventory.getBook().getSku(),
        inventory.getQuantity(),
        inventory.getReservedQuantity(),
        inventory.availableQuantity(),
        inventory.getMinThreshold(),
        inventory.isBelowThreshold(),
        inventory.getUpdatedAt());
  }

  public TransactionResponse toTransactionResponse(InventoryTransaction transaction) {
    String createdBy =
        transaction.getCreatedBy() == null ? null : transaction.getCreatedBy().getFullName();
    return new TransactionResponse(
        transaction.getId(),
        transaction.getType().name(),
        transaction.getDelta(),
        transaction.getQtyBefore(),
        transaction.getQtyAfter(),
        transaction.getReservedDelta(),
        transaction.getOrderId(),
        transaction.getNote(),
        createdBy,
        transaction.getCreatedAt());
  }
}
