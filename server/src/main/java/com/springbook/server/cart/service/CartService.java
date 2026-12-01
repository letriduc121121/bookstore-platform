package com.springbook.server.cart.service;

import com.springbook.server.cart.dto.*;

public interface CartService {
  CartResponse getCart(Long userId);

  CartResponse addCartItem(Long userId, CartRequest cartRequest);

  CartResponse updateCartItemQuantity(Long userId, Long itemId, int quantity);

  CartResponse removeCartItem(Long userId, Long itemId);

  void clearCart(Long userId);
}
