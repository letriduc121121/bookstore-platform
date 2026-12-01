package com.springbook.server.inventory.service;

import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.inventory.dto.request.AdjustRequest;
import com.springbook.server.inventory.dto.request.ImportStockRequest;
import com.springbook.server.inventory.dto.response.InventoryResponse;
import com.springbook.server.inventory.dto.response.TransactionResponse;
import com.springbook.server.inventory.model.InventoryTransactionType;
import java.util.List;

public interface InventoryService {
  PageResponse<InventoryResponse> listInventories(
      String searchKeyword, Boolean onlyBelowThreshold, int pageNumber, int pageSize);

  List<InventoryResponse> importStock(Long staffUserId, ImportStockRequest importStockRequest);

  InventoryResponse adjustInventory(
      Long staffUserId, Long inventoryId, AdjustRequest adjustRequest);

  PageResponse<TransactionResponse> listInventoryTransactions(
      Long inventoryId,
      InventoryTransactionType transactionType,
      int pageNumber,
      int pageSize);
}
