package com.springbook.server.cart.repository;

import com.springbook.server.cart.model.Cart;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {
  Optional<Cart> findByUser_Id(Long userId);
}
