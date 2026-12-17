package com.campus.reservation.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.campus.reservation.model.Maintenance;
import com.campus.reservation.model.Maintenance.Status;

public interface MaintenanceRepository extends JpaRepository<Maintenance, Long> {

    List<Maintenance> findByFacilityId(Long facilityId);

    List<Maintenance> findByAssignedTo(com.campus.reservation.model.User user);

    @Query("""
        SELECT m FROM Maintenance m
        WHERE m.facility.id = :facilityId
          AND m.status IN (com.campus.reservation.model.Maintenance.Status.SCHEDULED,
                           com.campus.reservation.model.Maintenance.Status.IN_PROGRESS)
          AND m.startDate < :end
          AND m.endDate > :start
        """)
    List<Maintenance> findConflicts(
            @Param("facilityId") Long facilityId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);
}
