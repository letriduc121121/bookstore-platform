package com.springbook.server.catalog.controller;

import com.springbook.server.catalog.dto.request.BookFilter;
import com.springbook.server.catalog.dto.request.BookRequest;
import com.springbook.server.catalog.dto.response.BookResponse;
import com.springbook.server.catalog.service.BookService;
import com.springbook.server.common.dto.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** API tra cứu và quản lý đầu sách. */
@RestController
@RequestMapping("/api/v1/books")
@RequiredArgsConstructor
public class BookController {
  private final BookService books;

  @GetMapping
  public ResponseEntity<ApiResponse<PageResponse<BookResponse>>> list(
      @Valid @ModelAttribute BookFilter bookFilter,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(books.listBooks(bookFilter, page, size)));
  }

  @GetMapping("/admin")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<PageResponse<BookResponse>>> listForAdmin(
      @Valid @ModelAttribute BookFilter bookFilter,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(books.listBooksForAdmin(bookFilter, page, size)));
  }

  @GetMapping("/{id}")
  public ResponseEntity<ApiResponse<BookResponse>> get(@PathVariable @Positive Long id) {
    return ResponseEntity.ok(ApiResponse.ok(books.getBookById(id)));
  }

  @PostMapping
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<BookResponse>> create(
      @Valid @RequestBody BookRequest bookRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(books.createBook(bookRequest)));
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<BookResponse>> update(
      @PathVariable @Positive Long id, @Valid @RequestBody BookRequest bookRequest) {
    return ResponseEntity.ok(ApiResponse.ok(books.updateBook(id, bookRequest)));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<Void>> delete(@PathVariable @Positive Long id) {
    books.deleteBook(id);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }
}
