package com.springbook.server.catalog.model;

import com.springbook.server.common.model.TimestampedEntity;
import com.springbook.server.common.util.SlugUtil;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Table(name = "books")
public class Book extends TimestampedEntity {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 40)
  private String sku = "BK-" + UUID.randomUUID().toString().replace("-", "");

  /** ISBN-10 hoặc ISBN-13, nullable */
  @Column(length = 20)
  private String isbn;

  /** Slug URL-friendly, duy nhất, tự sinh từ title + sku nếu không truyền */
  @Column(nullable = false, unique = true, length = 255)
  private String slug;

  /** Optimistic-locking version */
  @Version
  @Column(nullable = false)
  private int version;

  @Column(name = "publisher_name", length = 200)
  private String publisherName;

  @Column(name = "published_year")
  private Integer publishedYear;

  @Column(name = "page_count")
  private Integer pageCount;

  @Column(nullable = false, length = 30)
  private String language = "vi";

  @Column(name = "old_price", precision = 15, scale = 2)
  private BigDecimal oldPrice;

  @Column(name = "average_rating", nullable = false, precision = 3, scale = 2)
  private BigDecimal averageRating = BigDecimal.ZERO;

  @Column(name = "rating_count", nullable = false)
  private int ratingCount;

  @ElementCollection
  @CollectionTable(name = "book_images", joinColumns = @JoinColumn(name = "book_id"))
  @OrderColumn(name = "position")
  @Column(name = "url", length = 500, nullable = false)
  private List<String> images = new ArrayList<>();

  @BatchSize(size = 50)
  @ManyToMany(fetch = FetchType.LAZY)
  @JoinTable(
      name = "book_categories",
      joinColumns = @JoinColumn(name = "book_id"),
      inverseJoinColumns = @JoinColumn(name = "category_id"))
  private Set<Category> categories = new LinkedHashSet<>();

  @Column(nullable = false)
  private String title;

  @Column(name = "author_name", nullable = false, length = 200)
  private String authorName;

  @Column(length = 5000)
  private String description;

  @Column(nullable = false, precision = 15, scale = 2)
  private BigDecimal price;

  @Column(name = "cover_url", length = 500)
  private String coverUrl;

  @Column(nullable = false)
  private boolean active = true;

  @Builder
  public Book(
      String title,
      String authorName,
      String description,
      BigDecimal price,
      String coverUrl) {
    update(title, authorName, description, price, coverUrl);
    this.slug = SlugUtil.of(this.title, this.sku);
  }

  public void update(
      String title,
      String authorName,
      String description,
      BigDecimal price,
      String coverUrl) {
    this.title = title;
    this.authorName = authorName;
    this.description = description;
    this.price = price;
    this.coverUrl = coverUrl;
  }

  public void delete() {
    active = false;
  }

  public void updateActive(boolean active) {
    this.active = active;
  }

  public void updatePublishing(
      String sku,
      String publisherName,
      Integer publishedYear,
      Integer pageCount,
      String language,
      String isbn) {
    this.sku = sku;
    this.publisherName = publisherName;
    this.publishedYear = publishedYear;
    this.pageCount = pageCount;
    this.language = language;
    this.isbn = isbn;
    this.slug = SlugUtil.of(this.title, sku);
  }

  public void updatePresentation(
      BigDecimal oldPrice, List<String> images, Set<Category> categories) {
    this.oldPrice = oldPrice;
    this.images.clear();
    this.images.addAll(images);
    this.categories.clear();
    this.categories.addAll(categories);
  }
}
