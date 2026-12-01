package com.springbook.server.catalog.service;

import com.springbook.server.catalog.dto.request.CategoryRequest;
import com.springbook.server.catalog.dto.response.CategoryResponse;
import com.springbook.server.common.dto.PageResponse;
import java.util.List;

public interface CategoryService {
  List<CategoryResponse> listCategories();

  PageResponse<CategoryResponse> listPagedCategories(String keyword, int page, int size);

  CategoryResponse createCategory(CategoryRequest categoryRequest);

  CategoryResponse updateCategory(Long id, CategoryRequest categoryRequest);

  void deleteCategory(Long id);
}
