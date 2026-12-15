package com.campus.reservation.controller;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.campus.reservation.service.FacilityStatusService;

@RestController
@RequestMapping("/api/admin/facilities")
public class AdminFacilityStatusController {

    private final FacilityStatusService facilityStatusService;

    public AdminFacilityStatusController(FacilityStatusService facilityStatusService) {
        this.facilityStatusService = facilityStatusService;
    }

    @GetMapping("/status")
    public Map<String, Object> getFacilityStatus(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime startTime,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime endTime) {
        return facilityStatusService.getStatusOverview(date, startTime, endTime);
    }
}
