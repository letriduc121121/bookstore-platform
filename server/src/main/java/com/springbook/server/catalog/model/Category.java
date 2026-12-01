package com.springbook.server.catalog.model;

import com.springbook.server.common.model.TimestampedEntity;
import jakarta.persistence.*;
import java.time.Instant;
import lombok.*;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "categories")
public class Category extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "deleted_at")
  private Instant deletedAt;

  @Column(nullable = false)
  private boolean active = true;

  @Column(nullable = false, unique = true, length = 150)
  private String name;

  @Column(length = 500)
  private String description;

  @Builder
  public Category(String name, String description, Boolean active) {
    update(name, description, active);
  }

  public void update(String name, String description, Boolean active) {
    this.name = name;
    this.description = description;
    if (active != null) {
      this.active = active;
    }
  }

  public void delete() {
    active = false;
    deletedAt = Instant.now();
  }
}
