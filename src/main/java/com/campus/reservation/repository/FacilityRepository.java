
package com.campus.reservation.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.campus.reservation.model.Facility;

import jakarta.persistence.LockModeType;

public interface FacilityRepository extends JpaRepository<Facility, Long> {

    /**
     * Loads only facilities currently marked as available.
     */
    List<Facility> findByAvailableTrueAndArchivedFalse();

    /**
     * Loads a facility while holding a row lock, so two concurrent requests
     * for the same facility cannot both pass the conflict check.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM Facility f WHERE f.id = :id")
    Optional<Facility> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT f FROM Facility f
        WHERE (:type IS NULL OR LOWER(f.type) = LOWER(CAST(:type AS string)))
          AND (:location IS NULL OR LOWER(f.location) LIKE LOWER(CONCAT('%', CAST(:location AS string), '%')))
          AND (:building IS NULL OR LOWER(f.building) = LOWER(CAST(:building AS string)))
          AND (:roomNumber IS NULL OR LOWER(f.roomNumber) = LOWER(CAST(:roomNumber AS string)))
          AND (:minCapacity IS NULL OR f.capacity >= :minCapacity)
          AND (:maxCapacity IS NULL OR f.capacity <= :maxCapacity)
          AND (:available IS NULL OR f.available = :available)
          AND f.archived = false
        """)
    List<Facility> search(
            @Param("type") String type,
            @Param("location") String location,
            @Param("building") String building,
            @Param("roomNumber") String roomNumber,
            @Param("minCapacity") Integer minCapacity,
            @Param("maxCapacity") Integer maxCapacity,
            @Param("available") Boolean available);
}
