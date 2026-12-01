package com.springbook.server.cart.mapper;

import com.springbook.server.cart.dto.CartResponse;
import com.springbook.server.cart.model.Cart;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class CartMapper {
  public CartResponse toResponse(Cart cart, Map<Long, Integer> stockMap) {
    if (cart.getItems().isEmpty()) return empty();
    List<CartResponse.Item> items =
        cart.getItems().stream()
            .map(
                item -> {
                  var book = item.getBook();
                  int stock = stockMap.getOrDefault(book.getId(), 0);
                  return new CartResponse.Item(
                      item.getId(),
                      book.getId(),
                      book.getTitle(),
                      book.getCoverUrl(),
                      book.getPrice(),
                      item.getQuantity(),
                      book.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())),
                      stock,
                      book.isActive() && stock >= item.getQuantity());
                })
            .toList();
    return new CartResponse(
        items,
        items.stream().mapToInt(CartResponse.Item::getQuantity).sum(),
        items.stream()
            .map(CartResponse.Item::getLineTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
  }

  public CartResponse empty() {
    return new CartResponse(List.of(), 0, BigDecimal.ZERO);
  }
}
