package com.springbook.server.catalog.service;

import com.springbook.server.catalog.dto.request.BookFilter;
import com.springbook.server.catalog.dto.request.BookRequest;
import com.springbook.server.catalog.dto.response.BookResponse;
import com.springbook.server.common.dto.PageResponse;

public interface BookService {
  PageResponse<BookResponse> listBooks(BookFilter bookFilter, int page, int size);

  PageResponse<BookResponse> listBooksForAdmin(BookFilter bookFilter, int page, int size);

  BookResponse getBookById(Long id);

  BookResponse createBook(BookRequest bookRequest);

  BookResponse updateBook(Long id, BookRequest bookRequest);

  void deleteBook(Long id);

}
