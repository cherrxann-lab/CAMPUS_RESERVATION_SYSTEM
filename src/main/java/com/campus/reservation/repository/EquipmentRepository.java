package com.campus.reservation.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campus.reservation.model.Equipment;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
}
