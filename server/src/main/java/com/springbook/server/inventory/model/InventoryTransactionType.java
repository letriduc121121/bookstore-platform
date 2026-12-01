package com.springbook.server.inventory.model;

public enum InventoryTransactionType {
  IMPORT,
  ORDER_RESERVE,
  ORDER_DEDUCT,
  ORDER_CANCEL,
  ADJUSTMENT,
  RETURN,
  SALE,
  CANCEL_RETURN,
  EXPORT
}
