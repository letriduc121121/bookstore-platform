import { useCallback, useEffect, useRef, useState } from 'react';

export const DEFAULT_PAGE_SIZE = 10;

/**
 * Chuẩn hóa kết quả phân trang từ Spring Boot PageResponse
 * ({ content, page, size, totalElements, totalPages }) hoặc định dạng legacy ({ data, currentPage }).
 */
export function normalizePageResult(res, fallbackPage = 0, pageSize = DEFAULT_PAGE_SIZE) {
  const content = Array.isArray(res)
    ? res
    : (res?.content ?? res?.data ?? []);
  const size = Number(res?.size ?? pageSize) || DEFAULT_PAGE_SIZE;
  const page = Math.max(0, Number(res?.page ?? res?.currentPage ?? fallbackPage) || 0);
  const totalElements = Number(res?.totalElements ?? content.length) || 0;
  const totalPages = Math.max(1, Number(res?.totalPages ?? Math.ceil(totalElements / size)) || 1);
  return { content, page, size, totalElements, totalPages };
}

/**
 * Phân trang client-side (10 bản ghi/trang) cho danh sách dữ liệu cục bộ.
 */
export function paginateItems(items = [], page = 0, size = DEFAULT_PAGE_SIZE) {
  const safeSize = Math.max(1, Number(size) || DEFAULT_PAGE_SIZE);
  const totalElements = items.length;
  const totalPages = Math.max(1, Math.ceil(totalElements / safeSize));
  const safePage = Math.min(Math.max(0, Number(page) || 0), totalPages - 1);
  const start = safePage * safeSize;
  return {
    content: items.slice(start, start + safeSize),
    page: safePage,
    size: safeSize,
    totalElements,
    totalPages,
  };
}

/**
 * Hook quản lý tải danh sách CRUD có lọc & phân trang chuẩn 10 bản ghi/trang.
 */
export function useCrudPagination(
  fetcher,
  initialFilters = {},
  { pageSize = DEFAULT_PAGE_SIZE, enabled = true, onError } = {},
) {
  const [filters, setFilters] = useState(() => ({ ...initialFilters, page: 0 }));
  const [pageData, setPageData] = useState({
    content: [],
    page: 0,
    size: pageSize,
    totalElements: 0,
    totalPages: 1,
  });
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;

    const run = async () => {
      setFetching(true);
      setError('');
      try {
        const res = await fetcher({ ...filters, size: pageSize });
        if (!active) return;
        setPageData(normalizePageResult(res, filters.page, pageSize));
      } catch (err) {
        if (!active) return;
        const msg = err?.message || 'Không thể tải dữ liệu.';
        setError(msg);
        onErrorRef.current?.(msg, err);
      } finally {
        if (active) setFetching(false);
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [enabled, fetcher, filters, pageSize, reloadTick]);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 0 }));
  }, []);

  const setPage = useCallback((pageOrUpdater) => {
    setFilters((prev) => {
      const next = typeof pageOrUpdater === 'function' ? pageOrUpdater(prev.page) : pageOrUpdater;
      return { ...prev, page: Math.max(0, Number(next) || 0) };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ ...initialFilters, page: 0 });
  }, [initialFilters]);

  const reload = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  return {
    filters,
    setFilters,
    setFilter,
    setPage,
    resetFilters,
    reload,
    pageData,
    rows: pageData.content,
    loading: enabled && fetching,
    error,
    setError,
  };
}
