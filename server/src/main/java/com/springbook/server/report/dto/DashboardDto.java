package com.springbook.server.report.dto;

import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;

public class DashboardDto {

  @Builder
  public record Summary(
      BigDecimal totalRevenue,
      long totalOrders,
      long deliveredOrders,
      long cancelledOrders,
      BigDecimal averageOrderValue,
      long newCustomers,
      long codCount,
      long bankTransferCount) {}

  @Builder
  public record RevenuePoint(String label, BigDecimal revenue, long orderCount) {}

  @Builder
  public record TopBook(
      Long bookId,
      String title,
      String sku,
      String coverUrl,
      long soldQuantity,
      BigDecimal revenue) {}

  @Builder
  public record LowStockItem(
      Long inventoryId,
      Long bookId,
      String title,
      String sku,
      int quantity,
      int availableQuantity,
      int minThreshold) {}

  @Builder
  public record DashboardResponse(
      Summary summary,
      List<RevenuePoint> revenueSeries,
      List<TopBook> topBooks,
      List<LowStockItem> lowStockBooks) {}
}
