package com.epanchayat.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.epanchayat.backend.dto.DashboardResponse;
import com.epanchayat.backend.service.DashboardService;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public DashboardResponse getSummary() {
        return dashboardService.getSummary();
    }

    @GetMapping("/citizen/{userId}")
    public DashboardResponse getCitizenDashboard(@PathVariable Long userId) {
        return dashboardService.getCitizenDashboard(userId);
    }

    @GetMapping("/officer/{officerId}")
    public DashboardResponse getOfficerDashboard(@PathVariable Long officerId) {
        return dashboardService.getOfficerDashboard(officerId);
    }

    @GetMapping("/admin")
    public DashboardResponse getAdminDashboard() {
        return dashboardService.getAdminDashboard();
    }
}
