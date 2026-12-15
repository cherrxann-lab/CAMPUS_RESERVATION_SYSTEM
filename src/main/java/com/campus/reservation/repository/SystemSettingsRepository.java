package com.campus.reservation.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campus.reservation.model.SystemSettings;

public interface SystemSettingsRepository extends JpaRepository<SystemSettings, Long> {
}
