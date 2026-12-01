package com.springbook.server.cart.repository;

import com.springbook.server.cart.model.CartItem;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
  Optional<CartItem> findByIdAndCart_Id(Long itemId, Long cartId);
}
