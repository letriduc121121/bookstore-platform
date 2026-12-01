package com.springbook.server.catalog.service.impl;

import com.springbook.server.catalog.dto.request.CategoryRequest;
import com.springbook.server.catalog.dto.response.CategoryResponse;
import com.springbook.server.catalog.mapper.CatalogMapper;
import com.springbook.server.catalog.model.Category;
import com.springbook.server.catalog.repository.*;
import com.springbook.server.catalog.service.CategoryService;
import com.springbook.server.common.dto.PageResponse;
import com.springbook.server.common.exception.*;
import com.springbook.server.common.util.Pageables;
import com.springbook.server.common.util.TextUtil;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryServiceImpl implements CategoryService {
  private final CategoryRepository categories;
  private final CatalogMapper catalogMapper;

  public List<CategoryResponse> listCategories() {
    return categories.findByDeletedAtIsNullAndActiveTrue(Sort.by("name")).stream()
        .map(catalogMapper::toCategoryResponse)
        .toList();
  }

  public PageResponse<CategoryResponse> listPagedCategories(String keyword, int page, int size) {
    return PageResponse.from(
        categories
            .search(TextUtil.trimToEmpty(keyword), Pageables.ascBy(page, size, "name"))
            .map(catalogMapper::toCategoryResponse));
  }

  @Transactional
  public CategoryResponse createCategory(CategoryRequest categoryRequest) {
    validateName(categoryRequest.getName(), -1L);
    return catalogMapper.toCategoryResponse(
        categories.save(
            Category.builder()
                .name(categoryRequest.getName().strip())
                .description(categoryRequest.getDescription())
                .active(categoryRequest.getActive())
                .build()));
  }

  @Transactional
  public CategoryResponse updateCategory(Long id, CategoryRequest categoryRequest) {
    Category category = find(id);
    validateName(categoryRequest.getName(), id);
    category.update(
        categoryRequest.getName().strip(),
        categoryRequest.getDescription(),
        categoryRequest.getActive());
    return catalogMapper.toCategoryResponse(category);
  }

  @Transactional
  public void deleteCategory(Long id) {
    Category category =
        categories
            .findForUpdate(id)
            .filter(Category::isActive)
            .filter(item -> item.getDeletedAt() == null)
            .orElseThrow(() -> new ResourceNotFoundException("Danh mục"));
    category.delete();
  }

  private Category find(Long id) {
    return categories
        .findByIdAndDeletedAtIsNull(id)
        .orElseThrow(() -> new ResourceNotFoundException("Danh mục"));
  }

  private void validateName(String name, Long id) {
    if (categories.existsByNameIgnoreCaseAndIdNot(name.strip(), id)) {
      throw new AppException(ErrorCode.CATEGORY_NAME_ALREADY_EXISTS);
    }
  }
}
