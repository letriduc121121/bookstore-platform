package com.springbook.server.catalog.controller;

import com.springbook.server.catalog.dto.request.CategoryRequest;
import com.springbook.server.catalog.dto.response.CategoryResponse;
import com.springbook.server.catalog.service.CategoryService;
import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.common.dto.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/** API tra cứu và quản lý danh mục sách. */
@RestController
@RequestMapping("/api/v1/categories")
@Validated
@RequiredArgsConstructor
public class CategoryController {
  private final CategoryService categories;

  @GetMapping
  public ResponseEntity<ApiResponse<List<CategoryResponse>>> list() {
    return ResponseEntity.ok(ApiResponse.ok(categories.listCategories()));
  }

  @GetMapping("/paged")
  public ResponseEntity<ApiResponse<PageResponse<CategoryResponse>>> listPaged(
      @RequestParam(defaultValue = "") String keyword,
      @RequestParam(defaultValue = "0") @Min(0) int page,
      @RequestParam(defaultValue = "10") @Min(1) @Max(100) int size) {
    return ResponseEntity.ok(ApiResponse.ok(categories.listPagedCategories(keyword, page, size)));
  }

  @PostMapping
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<CategoryResponse>> create(
      @Valid @RequestBody CategoryRequest categoryRequest) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(ApiResponse.ok(categories.createCategory(categoryRequest)));
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<CategoryResponse>> update(
      @PathVariable @Positive Long id, @Valid @RequestBody CategoryRequest categoryRequest) {
    return ResponseEntity.ok(ApiResponse.ok(categories.updateCategory(id, categoryRequest)));
  }

  @DeleteMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN') or hasAuthority('CATALOG_MANAGE')")
  public ResponseEntity<ApiResponse<Void>> delete(@PathVariable @Positive Long id) {
    categories.deleteCategory(id);
    return ResponseEntity.ok(ApiResponse.ok(null));
  }
}
