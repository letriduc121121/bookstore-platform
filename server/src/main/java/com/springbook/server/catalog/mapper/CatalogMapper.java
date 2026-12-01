package com.springbook.server.catalog.mapper;

import com.springbook.server.catalog.dto.response.BookResponse;
import com.springbook.server.catalog.dto.response.CategoryResponse;
import com.springbook.server.catalog.model.Book;
import com.springbook.server.catalog.model.Category;
import java.util.LinkedHashSet;
import java.util.Objects;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Maps catalog entities to API response DTOs. */
@Component
public class CatalogMapper {

  public CategoryResponse toCategoryResponse(Category category) {
    return new CategoryResponse(
        category.getId(), category.getName(), category.getDescription(), category.isActive());
  }

  public BookResponse toBookResponse(Book book, int stock) {
    var categories =
        book.getCategories().stream()
            .filter(this::isAvailableCategory)
            .toList();

    return BookResponse.builder()
        .id(book.getId())
        .sku(book.getSku())
        .isbn(book.getIsbn())
        .slug(book.getSlug())
        .version(book.getVersion())
        .title(book.getTitle())
        .authorName(book.getAuthorName())
        .description(book.getDescription())
        .price(book.getPrice())
        .oldPrice(book.getOldPrice())
        .stock(stock)
        .coverUrl(book.getCoverUrl())
        .active(book.isActive())
        .categoryIds(
            categories.stream()
                .map(Category::getId)
                .collect(Collectors.toCollection(LinkedHashSet::new)))
        .categories(categories.stream().map(this::toCategoryResponse).toList())
        .publisherName(book.getPublisherName())
        .publishedYear(book.getPublishedYear())
        .pageCount(book.getPageCount())
        .language(book.getLanguage())
        .images(book.getImages().stream().filter(Objects::nonNull).toList())
        .averageRating(book.getAverageRating())
        .ratingCount(book.getRatingCount())
        .build();
  }

  private boolean isAvailableCategory(Category category) {
    return category.isActive() && category.getDeletedAt() == null;
  }
}
