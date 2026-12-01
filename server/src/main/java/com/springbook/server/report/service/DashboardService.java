package com.springbook.server.report.service;

import com.springbook.server.report.dto.DashboardDto.DashboardResponse;
import java.time.LocalDate;

public interface DashboardService {

  DashboardResponse getDashboard(LocalDate fromDate, LocalDate toDate, String groupBy);
}
