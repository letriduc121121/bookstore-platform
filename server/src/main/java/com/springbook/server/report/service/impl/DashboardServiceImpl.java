package com.springbook.server.report.service.impl;

import com.springbook.server.catalog.model.Book;
import com.springbook.server.common.util.DateTimeUtil;
import com.springbook.server.inventory.model.Inventory;
import com.springbook.server.inventory.repository.InventoryRepository;
import com.springbook.server.order.model.*;
import com.springbook.server.order.repository.OrderRepository;
import com.springbook.server.payment.model.Payment;
import com.springbook.server.payment.model.PaymentMethod;
import com.springbook.server.report.dto.DashboardDto.*;
import com.springbook.server.report.service.DashboardService;
import com.springbook.server.user.model.Role;
import com.springbook.server.user.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

  private final OrderRepository orders;
  private final UserRepository users;
  private final InventoryRepository inventories;

  @Override
  public DashboardResponse getDashboard(LocalDate fromDate, LocalDate toDate, String groupBy) {
    DateRange range = resolveRange(fromDate, toDate);
    String mode = groupBy == null ? "DAY" : groupBy.toUpperCase(Locale.ROOT);
    List<Order> rangeOrders =
        orders.findByCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAsc(
            range.from(), range.to());

    OrderMetrics metrics = aggregateOrders(rangeOrders, mode);
    long newCustomers =
        users.countByRoleAndDeletedAtIsNullAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
            Role.CUSTOMER, range.from(), range.to());

    return DashboardResponse.builder()
        .summary(buildSummary(metrics, rangeOrders.size(), newCustomers))
        .revenueSeries(buildRevenueSeries(metrics, mode))
        .topBooks(buildTopBooks(metrics.bookAggs))
        .lowStockBooks(buildLowStock())
        .build();
  }

  private DateRange resolveRange(LocalDate fromDate, LocalDate toDate) {
    Instant from =
        fromDate != null ? fromDate.atStartOfDay(DateTimeUtil.VN_ZONE).toInstant() : Instant.EPOCH;
    Instant to =
        toDate != null
            ? toDate.plusDays(1).atStartOfDay(DateTimeUtil.VN_ZONE).toInstant()
            : Instant.now().plus(1, ChronoUnit.DAYS);
    return new DateRange(from, to);
  }

  private OrderMetrics aggregateOrders(List<Order> rangeOrders, String mode) {
    OrderMetrics metrics = new OrderMetrics();
    for (Order order : rangeOrders) {
      tallyPaymentMethod(metrics, order);
      if (order.getStatus() == OrderStatus.CANCELLED) {
        metrics.cancelledOrders++;
        continue;
      }
      if (order.getStatus() == OrderStatus.DELIVERED) {
        recordDelivered(metrics, order, mode);
      }
      accumulateBookSales(metrics.bookAggs, order.getItems());
    }
    return metrics;
  }

  private void tallyPaymentMethod(OrderMetrics metrics, Order order) {
    Payment latest = order.getPayments().isEmpty() ? null : order.getPayments().getFirst();
    if (latest != null && latest.getPaymentMethod() == PaymentMethod.COD) {
      metrics.codCount++;
    } else {
      metrics.bankTransferCount++;
    }
  }

  private void recordDelivered(OrderMetrics metrics, Order order, String mode) {
    metrics.deliveredOrders++;
    BigDecimal amount = order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO;
    metrics.totalRevenue = metrics.totalRevenue.add(amount);
    LocalDate bucket = bucketKey(order.getCreatedAt(), mode);
    metrics.bucketRevenue.merge(bucket, amount, BigDecimal::add);
    metrics.bucketOrders.merge(bucket, 1L, Long::sum);
  }

  private void accumulateBookSales(Map<Long, BookAgg> bookAggs, List<OrderItem> items) {
    for (OrderItem item : items) {
      Book book = item.getBook();
      String img = item.getImageUrl() != null ? item.getImageUrl() : book.getCoverUrl();
      BookAgg agg =
          bookAggs.computeIfAbsent(
              book.getId(), id -> new BookAgg(id, item.getBookTitle(), book.getSku(), img));
      agg.soldQuantity += item.getQuantity();
      agg.revenue = agg.revenue.add(item.getLineTotal());
    }
  }

  private Summary buildSummary(OrderMetrics m, long totalOrders, long newCustomers) {
    BigDecimal avg =
        m.deliveredOrders > 0
            ? m.totalRevenue.divide(BigDecimal.valueOf(m.deliveredOrders), 0, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;
    return Summary.builder()
        .totalRevenue(m.totalRevenue)
        .totalOrders(totalOrders)
        .deliveredOrders(m.deliveredOrders)
        .cancelledOrders(m.cancelledOrders)
        .averageOrderValue(avg)
        .newCustomers(newCustomers)
        .codCount(m.codCount)
        .bankTransferCount(m.bankTransferCount)
        .build();
  }

  private List<RevenuePoint> buildRevenueSeries(OrderMetrics m, String mode) {
    DateTimeFormatter fmt =
        switch (mode) {
          case "MONTH" -> DateTimeFormatter.ofPattern("MM/yyyy");
          case "YEAR" -> DateTimeFormatter.ofPattern("yyyy");
          default -> DateTimeFormatter.ofPattern("dd/MM");
        };
    return m.bucketRevenue.entrySet().stream()
        .map(
            e ->
                RevenuePoint.builder()
                    .label(e.getKey().format(fmt))
                    .revenue(e.getValue())
                    .orderCount(m.bucketOrders.getOrDefault(e.getKey(), 0L))
                    .build())
        .toList();
  }

  private List<TopBook> buildTopBooks(Map<Long, BookAgg> bookAggs) {
    return bookAggs.values().stream()
        .sorted(
            Comparator.comparingLong((BookAgg b) -> b.soldQuantity)
                .reversed()
                .thenComparing((BookAgg b) -> b.revenue, Comparator.reverseOrder()))
        .limit(5)
        .map(
            b ->
                TopBook.builder()
                    .bookId(b.bookId)
                    .title(b.title)
                    .sku(b.sku)
                    .coverUrl(b.coverUrl)
                    .soldQuantity(b.soldQuantity)
                    .revenue(b.revenue)
                    .build())
        .toList();
  }

  private List<LowStockItem> buildLowStock() {
    return inventories.findAll().stream()
        .filter(Inventory::isBelowThreshold)
        .sorted(Comparator.comparingInt(Inventory::availableQuantity))
        .limit(8)
        .map(
            inv ->
                LowStockItem.builder()
                    .inventoryId(inv.getId())
                    .bookId(inv.getBook().getId())
                    .title(inv.getBook().getTitle())
                    .sku(inv.getBook().getSku())
                    .quantity(inv.getQuantity())
                    .availableQuantity(inv.availableQuantity())
                    .minThreshold(inv.getMinThreshold())
                    .build())
        .toList();
  }

  private static LocalDate bucketKey(Instant createdAt, String mode) {
    LocalDate date = createdAt.atZone(DateTimeUtil.VN_ZONE).toLocalDate();
    return switch (mode) {
      case "MONTH" -> date.withDayOfMonth(1);
      case "YEAR" -> date.withDayOfYear(1);
      default -> date;
    };
  }

  private record DateRange(Instant from, Instant to) {}

  private static class OrderMetrics {
    BigDecimal totalRevenue = BigDecimal.ZERO;
    long deliveredOrders = 0;
    long cancelledOrders = 0;
    long codCount = 0;
    long bankTransferCount = 0;
    final Map<LocalDate, BigDecimal> bucketRevenue = new TreeMap<>();
    final Map<LocalDate, Long> bucketOrders = new TreeMap<>();
    final Map<Long, BookAgg> bookAggs = new HashMap<>();
  }

  private static class BookAgg {
    final Long bookId;
    final String title;
    final String sku;
    final String coverUrl;
    long soldQuantity = 0;
    BigDecimal revenue = BigDecimal.ZERO;

    BookAgg(Long bookId, String title, String sku, String coverUrl) {
      this.bookId = bookId;
      this.title = title;
      this.sku = sku;
      this.coverUrl = coverUrl;
    }
  }
}
