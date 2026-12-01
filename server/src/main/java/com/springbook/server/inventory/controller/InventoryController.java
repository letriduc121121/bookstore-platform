package com.springbook.server.inventory.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.security.CurrentUser;
import com.springbook.server.inventory.dto.request.AdjustRequest;
import com.springbook.server.inventory.dto.request.ImportStockRequest;
import com.springbook.server.inventory.dto.response.InventoryResponse;
import com.springbook.server.inventory.dto.response.TransactionResponse;
import com.springbook.server.inventory.model.InventoryTransactionType;
import com.springbook.server.inventory.service.InventoryService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** API quản lý tồn kho và lịch sử biến động kho. */
@RestController
@RequestMapping("/api/v1/inventory")
@PreAuthorize("hasRole('ADMIN') or hasAuthority('WAREHOUSE_MANAGE')")
@Validated
@RequiredArgsConstructor
public class InventoryController {
  private final InventoryService inventoryService;

  @GetMapping
  public ResponseEntity<ApiResponse<PageResponse<InventoryResponse>>> list(
      @RequestParam(name = "keyword", required = false) String searchKeyword,
      @RequestParam(name = "belowThreshold", required = false) Boolean onlyBelowThreshold,
      @RequestParam(name = "page", defaultValue = "0") @Min(0) int pageNumber,
      @RequestParam(name = "size", defaultValue = "10") @Min(1) @Max(100) int pageSize) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            inventoryService.listInventories(
                searchKeyword, onlyBelowThreshold, pageNumber, pageSize)));
  }

  @PostMapping("/import")
  public ResponseEntity<ApiResponse<List<InventoryResponse>>> importStock(
      @AuthenticationPrincipal CurrentUser currentUser,
      @Valid @RequestBody ImportStockRequest importStockRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(inventoryService.importStock(currentUser.id(), importStockRequest)));
  }

  @PutMapping("/{inventoryId}/adjust")
  public ResponseEntity<ApiResponse<InventoryResponse>> adjust(
      @AuthenticationPrincipal CurrentUser currentUser,
      @PathVariable("inventoryId") @Positive Long inventoryId,
      @Valid @RequestBody AdjustRequest adjustRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            inventoryService.adjustInventory(currentUser.id(), inventoryId, adjustRequest)));
  }

  @GetMapping("/{inventoryId}/transactions")
  public ResponseEntity<ApiResponse<PageResponse<TransactionResponse>>> transactions(
      @PathVariable("inventoryId") @Positive Long inventoryId,
      @RequestParam(name = "type", required = false) InventoryTransactionType transactionType,
      @RequestParam(name = "page", defaultValue = "0") @Min(0) int pageNumber,
      @RequestParam(name = "size", defaultValue = "10") @Min(1) @Max(100) int pageSize) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            inventoryService.listInventoryTransactions(
                inventoryId, transactionType, pageNumber, pageSize)));
  }
}
