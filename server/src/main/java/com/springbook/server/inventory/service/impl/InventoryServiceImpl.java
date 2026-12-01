package com.springbook.server.inventory.service.impl;

import com.springbook.server.catalog.model.Book;
import com.springbook.server.catalog.repository.BookRepository;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.ResourceNotFoundException;
import com.springbook.server.common.util.Pageables;
import com.springbook.server.common.util.TextUtil;
import com.springbook.server.inventory.dto.request.AdjustRequest;
import com.springbook.server.inventory.dto.request.ImportStockItem;
import com.springbook.server.inventory.dto.request.ImportStockRequest;
import com.springbook.server.inventory.dto.response.InventoryResponse;
import com.springbook.server.inventory.dto.response.TransactionResponse;
import com.springbook.server.inventory.mapper.InventoryMapper;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.model.InventoryTransaction;
import com.springbook.server.inventory.model.InventoryTransactionType;
import com.springbook.server.inventory.repository.InventoryRepository;
import com.springbook.server.inventory.repository.InventoryTransactionRepository;
import com.springbook.server.inventory.service.InventoryService;
import com.springbook.server.user.model.User;
import com.springbook.server.user.repository.UserRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryServiceImpl implements InventoryService {

  private final InventoryRepository inventories;
  private final InventoryTransactionRepository transactions;
  private final BookRepository books;
  private final UserRepository users;
  private final InventoryMapper inventoryMapper;

  @Override
  public PageResponse<InventoryResponse> listInventories(
      String searchKeyword, Boolean onlyBelowThreshold, int pageNumber, int pageSize) {
    var pageable = Pageables.descById(pageNumber, pageSize);
    var page =
        inventories.search(TextUtil.trimToEmpty(searchKeyword), onlyBelowThreshold, pageable);
    return PageResponse.from(page.map(inventoryMapper::toInventoryResponse));
  }

  @Override
  @Transactional
  public List<InventoryResponse> importStock(
      Long staffUserId, ImportStockRequest importStockRequest) {
    User staffUser = findUserById(staffUserId);
    Map<Long, Integer> quantityByBookId = mergeImportItems(importStockRequest.getItems());
    List<InventoryResponse> updatedInventories = new ArrayList<>(quantityByBookId.size());
    quantityByBookId.forEach(
        (bookId, importQuantity) ->
            updatedInventories.add(
                importOne(staffUser, bookId, importQuantity, importStockRequest.getNote())));
    return updatedInventories;
  }

  @Override
  @Transactional
  public InventoryResponse adjustInventory(
      Long staffUserId, Long inventoryId, AdjustRequest adjustRequest) {
    User staffUser = findUserById(staffUserId);
    Inventory inventory =
        inventories
            .findById(inventoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Tồn kho"));
    int quantityBefore = inventory.adjust(adjustRequest.getQuantity());
    inventory.updateThreshold(adjustRequest.getMinThreshold());
    saveTransaction(
        inventory,
        InventoryTransactionType.ADJUSTMENT,
        adjustRequest.getQuantity() - quantityBefore,
        quantityBefore,
        adjustRequest.getNote(),
        staffUser);
    return inventoryMapper.toInventoryResponse(inventory);
  }

  @Override
  public PageResponse<TransactionResponse> listInventoryTransactions(
      Long inventoryId, InventoryTransactionType transactionType, int pageNumber, int pageSize) {
    var pageable = Pageables.descBy(pageNumber, pageSize, "createdAt");
    var result =
        transactionType == null
            ? transactions.findByInventory_Id(inventoryId, pageable)
            : transactions.findByInventory_IdAndType(inventoryId, transactionType, pageable);
    return PageResponse.from(result.map(inventoryMapper::toTransactionResponse));
  }

  private InventoryResponse importOne(
      User staffUser, Long bookId, int importQuantity, String note) {
    Book book =
        books
            .findByIdAndActiveTrue(bookId)
            .orElseThrow(() -> new ResourceNotFoundException("Sách"));
    Inventory inventory =
        inventories
            .findForUpdate(bookId)
            .orElseGet(
                () ->
                    inventories.save(
                        Inventory.builder().book(book).quantity(0).minThreshold(5).build()));
    int quantityBefore = inventory.importStock(importQuantity);
    saveTransaction(
        inventory,
        InventoryTransactionType.IMPORT,
        importQuantity,
        quantityBefore,
        note,
        staffUser);
    return inventoryMapper.toInventoryResponse(inventory);
  }

  private User findUserById(Long userId) {
    return users.findById(userId).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));
  }

  private Map<Long, Integer> mergeImportItems(List<ImportStockItem> importItems) {
    Map<Long, Integer> quantityByBookId = new TreeMap<>();
    importItems.forEach(
        item -> quantityByBookId.merge(item.getBookId(), item.getQuantity(), Integer::sum));
    return quantityByBookId;
  }

  private void saveTransaction(
      Inventory inventory,
      InventoryTransactionType transactionType,
      int quantityDelta,
      int quantityBefore,
      String note,
      User createdByUser) {
    transactions.save(
        InventoryTransaction.builder()
            .inventory(inventory)
            .type(transactionType)
            .delta(quantityDelta)
            .qtyBefore(quantityBefore)
            .note(note)
            .createdBy(createdByUser)
            .build());
  }
}
