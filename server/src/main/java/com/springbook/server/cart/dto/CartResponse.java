package com.springbook.server.cart.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CartResponse {
  private final List<Item> items;
  private final int totalQuantity;
  private final BigDecimal totalAmount;

  @Getter
  @AllArgsConstructor
  public static class Item {
    private final Long id;
    private final Long bookId;
    private final String title;
    private final String image;
    private final BigDecimal unitPrice;
    private final int quantity;
    private final BigDecimal lineTotal;
    private final int stock;
    private final boolean available;
  }
}
