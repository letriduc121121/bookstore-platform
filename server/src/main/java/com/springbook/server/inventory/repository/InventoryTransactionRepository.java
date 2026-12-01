package com.springbook.server.inventory.repository;

import com.springbook.server.inventory.model.InventoryTransaction;
import com.springbook.server.inventory.model.InventoryTransactionType;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryTransactionRepository extends JpaRepository<InventoryTransaction, Long> {

  Page<InventoryTransaction> findByInventory_Id(Long inventoryId, Pageable pageable);

  Page<InventoryTransaction> findByInventory_IdAndType(
      Long inventoryId, InventoryTransactionType type, Pageable pageable);

  List<InventoryTransaction> findByOrderIdAndTypeOrderByIdAsc(
      Long orderId, InventoryTransactionType type);
}
