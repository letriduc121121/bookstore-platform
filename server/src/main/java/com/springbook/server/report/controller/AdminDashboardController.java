package com.springbook.server.report.controller;

import com.springbook.server.common.dto.ApiResponse;
import com.springbook.server.report.dto.DashboardDto.DashboardResponse;
import com.springbook.server.report.service.DashboardService;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** API báo cáo và thống kê tổng quan cho quản trị viên. */
@RestController
@RequestMapping("/api/v1/admin/dashboard")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminDashboardController {

  private final DashboardService dashboard;

  @GetMapping
  public ResponseEntity<ApiResponse<DashboardResponse>> get(
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate fromDate,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
          LocalDate toDate,
      @RequestParam(defaultValue = "DAY") String groupBy) {
    return ResponseEntity.ok(ApiResponse.ok(dashboard.getDashboard(fromDate, toDate, groupBy)));
  }
}
