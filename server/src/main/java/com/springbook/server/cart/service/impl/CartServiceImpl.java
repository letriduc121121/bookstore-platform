package com.springbook.server.cart.service.impl;

import com.springbook.server.cart.dto.*;
import com.springbook.server.cart.mapper.CartMapper;
import com.springbook.server.cart.model.*;
import com.springbook.server.cart.repository.CartRepository;
import com.springbook.server.cart.service.CartService;
import com.springbook.server.catalog.model.Book;
import com.springbook.server.catalog.repository.BookRepository;
import com.springbook.server.common.exception.*;
import com.springbook.server.inventory.repository.InventoryRepository;
import com.springbook.server.user.repository.UserRepository;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CartServiceImpl implements CartService {

  private final CartRepository carts;
  private final BookRepository books;
  private final UserRepository users;
  private final InventoryRepository inventories;
  private final CartMapper cartMapper;

  public CartResponse getCart(Long userId) {
    return carts.findByUser_Id(userId).map(this::toResponse).orElseGet(cartMapper::empty);
  }

  @Transactional
  public CartResponse addCartItem(Long userId, CartRequest cartRequest) {
    Cart cart = resolveUserCart(userId);
    Book book = findActiveBook(cartRequest.getBookId());
    CartItem existing = findItemByBook(cart, book.getId());
    int quantity = cartRequest.getQuantity() + (existing == null ? 0 : existing.getQuantity());
    checkStock(book, quantity);
    if (existing == null) cart.add(book, quantity);
    else existing.changeQuantity(quantity);
    carts.saveAndFlush(cart);
    return toResponse(cart);
  }

  @Transactional
  public CartResponse updateCartItemQuantity(Long userId, Long itemId, int quantity) {
    Cart cart = resolveUserCart(userId);
    CartItem item = findItem(cart, itemId);
    checkStock(item.getBook(), quantity);
    item.changeQuantity(quantity);
    return toResponse(cart);
  }

  @Transactional
  public CartResponse removeCartItem(Long userId, Long itemId) {
    Cart cart = resolveUserCart(userId);
    cart.remove(findItem(cart, itemId));
    return toResponse(cart);
  }

  @Transactional
  public void clearCart(Long userId) {
    resolveUserCart(userId).clear();
  }

  private CartResponse toResponse(Cart cart) {
    if (cart.getItems().isEmpty()) return cartMapper.empty();
    Set<Long> bookIds =
        cart.getItems().stream().map(item -> item.getBook().getId()).collect(Collectors.toSet());
    Map<Long, Integer> stockMap = inventories.availableStockMap(bookIds);
    return cartMapper.toResponse(cart, stockMap);
  }

  private Cart resolveUserCart(Long userId) {
    var user =
        users.findForUpdate(userId).orElseThrow(() -> new ResourceNotFoundException("Người dùng"));
    return carts.findByUser_Id(userId).orElseGet(() -> carts.save(new Cart(user)));
  }

  private CartItem findItem(Cart cart, Long itemId) {
    return cart.getItems().stream()
        .filter(item -> item.getId().equals(itemId))
        .findFirst()
        .orElseThrow(() -> new ResourceNotFoundException("Mục giỏ hàng"));
  }

  private CartItem findItemByBook(Cart cart, Long bookId) {
    return cart.getItems().stream()
        .filter(item -> item.getBook().getId().equals(bookId))
        .findFirst()
        .orElse(null);
  }

  private Book findActiveBook(Long bookId) {
    return books
        .findByIdAndActiveTrue(bookId)
        .orElseThrow(() -> new ResourceNotFoundException("Sách"));
  }

  private void checkStock(Book book, int quantity) {
    int available = inventories.sumAvailableByBookId(book.getId());
    if (!book.isActive() || quantity > available || quantity > 999) {
      throw new AppException(ErrorCode.CART_QUANTITY_EXCEEDS_LIMIT);
    }
  }
}
