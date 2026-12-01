package com.springbook.server.cart.model;

import com.springbook.server.catalog.model.Book;
import com.springbook.server.common.model.TimestampedEntity;
import com.springbook.server.user.model.User;
import jakarta.persistence.*;
import java.util.*;
import lombok.*;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "carts")
public class Cart extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @OneToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "user_id", nullable = false, unique = true)
  private User user;

  @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
  @OrderBy("id")
  private List<CartItem> items = new ArrayList<>();

  public Cart(User user) {
    this.user = user;
  }

  public void add(Book book, int quantity) {
    items.add(new CartItem(this, book, quantity));
  }

  public void remove(CartItem item) {
    items.remove(item);
  }

  public void clear() {
    items.clear();
  }
}
