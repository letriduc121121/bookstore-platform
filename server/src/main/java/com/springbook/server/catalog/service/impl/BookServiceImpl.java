package com.springbook.server.catalog.service.impl;

import com.springbook.server.catalog.dto.request.BookFilter;
import com.springbook.server.catalog.dto.request.BookRequest;
import com.springbook.server.catalog.dto.response.BookResponse;
import com.springbook.server.catalog.mapper.CatalogMapper;
import com.springbook.server.catalog.model.*;
import com.springbook.server.catalog.repository.*;
import com.springbook.server.catalog.service.BookService;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.*;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.repository.InventoryRepository;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookServiceImpl implements BookService {

  private final BookRepository books;
  private final CategoryRepository categories;
  private final InventoryRepository inventories;
  private final CatalogMapper catalogMapper;

  public PageResponse<BookResponse> listBooks(BookFilter bookFilter, int page, int size) {
    return searchBooks(bookFilter, page, size, false);
  }

  public PageResponse<BookResponse> listBooksForAdmin(
      BookFilter bookFilter, int page, int size) {
    return searchBooks(bookFilter, page, size, true);
  }

  private PageResponse<BookResponse> searchBooks(
      BookFilter bookFilter, int page, int size, boolean includeInactive) {
    if (bookFilter.getMinPrice() != null
        && bookFilter.getMaxPrice() != null
        && bookFilter.getMinPrice().compareTo(bookFilter.getMaxPrice()) > 0) {
      throw new AppException(ErrorCode.INVALID_PRICE_RANGE);
    }
    Sort sort =
        switch (bookFilter.sortOrDefault()) {
          case "price_asc" -> Sort.by("price").ascending();
          case "price_desc" -> Sort.by("price").descending();
          case "rating_asc" -> Sort.by("averageRating").ascending();
          case "rating_desc" -> Sort.by("averageRating").descending();
          default -> Sort.by("createdAt").descending();
        };
    Page<Book> result =
        books.search(
            bookFilter.keywordOrEmpty(),
            bookFilter.getCategoryId(),
            includeInactive,
            bookFilter.getMinPrice(),
            bookFilter.getMaxPrice(),
            bookFilter.getMinRating(),
            bookFilter.getInStock(),
            PageRequest.of(page, size, sort.and(Sort.by("id").descending())));

    List<Long> bookIds = result.getContent().stream().map(Book::getId).toList();
    Map<Long, Integer> stockMap = inventories.availableStockMap(bookIds);
    return PageResponse.from(
        result.map(
            book -> catalogMapper.toBookResponse(book, stockMap.getOrDefault(book.getId(), 0))));
  }

  public BookResponse getBookById(Long id) {
    Book book =
        books.findByIdAndActiveTrue(id).orElseThrow(() -> new ResourceNotFoundException("Sách"));
    return catalogMapper.toBookResponse(book, inventories.sumAvailableByBookId(id));
  }

  public BookResponse getBookBySlug(String slug) {
    Book book =
        books
            .findBySlugAndActiveTrue(slug)
            .orElseThrow(() -> new ResourceNotFoundException("Sách"));
    return catalogMapper.toBookResponse(book, inventories.sumAvailableByBookId(book.getId()));
  }

  @Transactional
  public BookResponse createBook(BookRequest bookRequest) {
    Book book =
        Book.builder()
            .title(bookRequest.getTitle().strip())
            .authorName(bookRequest.getAuthorName().strip())
            .description(bookRequest.getDescription())
            .price(bookRequest.getPrice())
            .coverUrl(bookRequest.getCoverUrl())
            .build();
    details(book, bookRequest, -1L);
    Book saved = books.saveAndFlush(book);
    // Tạo inventory record cho sách mới (tồn kho ban đầu = 0)
    inventories.save(new Inventory(saved, 0, 5));
    return catalogMapper.toBookResponse(saved, 0);
  }

  @Transactional
  public BookResponse updateBook(Long id, BookRequest bookRequest) {
    Book book =
        books
            .findForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Sách"));
    book.update(
        bookRequest.getTitle().strip(),
        bookRequest.getAuthorName().strip(),
        bookRequest.getDescription(),
        bookRequest.getPrice(),
        bookRequest.getCoverUrl());
    if (bookRequest.getActive() != null) {
      book.updateActive(bookRequest.getActive());
    }
    details(book, bookRequest, id);
    return catalogMapper.toBookResponse(book, inventories.sumAvailableByBookId(id));
  }

  @Transactional
  public void deleteBook(Long id) {
    Book book =
        books
            .findForUpdate(id)
            .filter(Book::isActive)
            .orElseThrow(() -> new ResourceNotFoundException("Sách"));
    book.delete();
  }

  // ── private helpers ──────────────────────────────────────────────────────

  private void details(Book book, BookRequest bookRequest, Long id) {
    if (books.existsBySkuIgnoreCaseAndIdNot(bookRequest.getSku().strip(), id)) {
      throw new AppException(ErrorCode.SKU_ALREADY_USED);
    }
    Set<Category> selectedCategories = categories(bookRequest.getCategoryIds());
    book.updatePublishing(
        bookRequest.getSku().strip(),
        bookRequest.getPublisherName(),
        bookRequest.getPublishedYear(),
        bookRequest.getPageCount(),
        bookRequest.getLanguage().strip(),
        bookRequest.getIsbn() != null ? bookRequest.getIsbn().strip() : null);
    book.updatePresentation(
        bookRequest.getOldPrice(),
        bookRequest.getImages() == null ? List.of() : bookRequest.getImages(),
        selectedCategories);
  }

  private Set<Category> categories(Set<Long> categoryIds) {
    if (categoryIds == null || categoryIds.isEmpty()) {
      throw new AppException(HttpStatus.BAD_REQUEST, "Chọn ít nhất một danh mục cho sách");
    }

    List<Category> selectedCategories =
        categories.findAllByIdInAndDeletedAtIsNullAndActiveTrue(categoryIds);
    if (selectedCategories.size() != categoryIds.size()) {
      throw new ResourceNotFoundException("Danh mục");
    }
    return new LinkedHashSet<>(selectedCategories);
  }
}
