package com.epanchayat.backend.service;

import com.epanchayat.backend.dto.DashboardResponse;

public interface DashboardService {

    DashboardResponse getSummary();

    DashboardResponse getCitizenDashboard(Long userId);

    DashboardResponse getOfficerDashboard(Long officerId);

    DashboardResponse getAdminDashboard();
}
