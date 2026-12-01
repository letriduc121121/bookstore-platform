package com.springbook.server.cart.controller;

import com.springbook.server.cart.dto.*;
import com.springbook.server.cart.service.CartService;
import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.security.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** API quản lý giỏ hàng của người dùng. */
@RestController
@RequestMapping("/api/v1/cart")
@PreAuthorize("hasAnyRole('GUEST', 'CUSTOMER', 'ADMIN')")
@RequiredArgsConstructor
public class CartController {
  private final CartService carts;

  @GetMapping
  public ResponseEntity<ApiResponse<CartResponse>> get(@AuthenticationPrincipal CurrentUser user) {
    return ResponseEntity.ok(ApiResponse.ok(carts.getCart(user.id())));
  }

  @PostMapping("/items")
  public ResponseEntity<ApiResponse<CartResponse>> add(
      @AuthenticationPrincipal CurrentUser user, @Valid @RequestBody CartRequest cartRequest) {
    return ResponseEntity.ok(ApiResponse.ok(carts.addCartItem(user.id(), cartRequest)));
  }

  @PutMapping("/items/{itemId}")
  public ResponseEntity<ApiResponse<CartResponse>> update(
      @AuthenticationPrincipal CurrentUser user,
      @PathVariable @Positive Long itemId,
      @Valid @RequestBody CartQuantityRequest cartQuantityRequest) {
    return ResponseEntity.ok(
        ApiResponse.ok(
            carts.updateCartItemQuantity(user.id(), itemId, cartQuantityRequest.getQuantity())));
  }

  @DeleteMapping("/items/{itemId}")
  public ResponseEntity<ApiResponse<CartResponse>> remove(
      @AuthenticationPrincipal CurrentUser user, @PathVariable @Positive Long itemId) {
    return ResponseEntity.ok(ApiResponse.ok(carts.removeCartItem(user.id(), itemId)));
  }

  @DeleteMapping
  public ResponseEntity<ApiResponse<Void>> clear(@AuthenticationPrincipal CurrentUser user) {
    carts.clearCart(user.id());
    return ResponseEntity.ok(ApiResponse.ok(null));
  }
}
