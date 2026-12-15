
package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.Equipment;
import com.campus.reservation.model.Facility;
import com.campus.reservation.repository.EquipmentRepository;
import com.campus.reservation.repository.FacilityRepository;

@Service
public class FacilityService {

    private final FacilityRepository facilityRepository;
    private final EquipmentRepository equipmentRepository;

    public FacilityService(
            FacilityRepository facilityRepository,
            EquipmentRepository equipmentRepository) {
        this.facilityRepository = facilityRepository;
        this.equipmentRepository = equipmentRepository;
    }

    /**
     * Returns all facilities, including unavailable ones.
     * Intended for administrative management.
     */
    public List<Facility> getAllFacilities() {
        return facilityRepository.findAll();
    }

    /**
     * Returns only facilities marked as available.
     */
    public List<Facility> getAvailableFacilities() {
        return facilityRepository.findByAvailableTrue();
    }

    public Facility getFacilityById(Long id) {
        return facilityRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Facility", "id", id));
    }

    @Transactional
    public Facility createFacility(Facility facility) {
        facility.setAvailable(true);
        if (facility.getStatus() == null || facility.getStatus().isBlank()) {
            facility.setStatus("AVAILABLE");
        }
        if (facility.getCategory() == null || facility.getCategory().isBlank()) {
            facility.setCategory("Other Facilities");
        }
        return facilityRepository.save(facility);
    }

    @Transactional
    public Facility updateFacility(Long id, Facility updatedFacility) {

        Facility facility = getFacilityById(id);

        facility.setName(updatedFacility.getName());
        facility.setDescription(updatedFacility.getDescription());
        facility.setType(updatedFacility.getType());
        facility.setLocation(updatedFacility.getLocation());
        facility.setCapacity(updatedFacility.getCapacity());
        facility.setAvailable(updatedFacility.isAvailable());
        facility.setBuilding(updatedFacility.getBuilding());
        facility.setRoomNumber(updatedFacility.getRoomNumber());
        facility.setCategory(updatedFacility.getCategory());
        facility.setPhotoUrl(updatedFacility.getPhotoUrl());
        facility.setFloor(updatedFacility.getFloor());
        facility.setOperatingHours(updatedFacility.getOperatingHours());
        facility.setBookingDays(updatedFacility.getBookingDays());
        facility.setMaxDurationMinutes(updatedFacility.getMaxDurationMinutes());
        facility.setMinAdvanceMinutes(updatedFacility.getMinAdvanceMinutes());
        facility.setArchived(updatedFacility.isArchived());
        facility.setStatus(updatedFacility.getStatus());

        return facilityRepository.save(facility);
    }

    public List<Facility> searchFacilities(
            String type,
            String location,
            String building,
            String roomNumber,
            Integer minCapacity,
            Integer maxCapacity,
            Boolean available) {

        return facilityRepository.search(
                type, location, building, roomNumber, minCapacity, maxCapacity, available);
    }

    public List<Facility> filterByEquipment(List<Long> equipmentIds) {
        List<Facility> all = facilityRepository.findAll();
        if (equipmentIds == null || equipmentIds.isEmpty()) {
            return all;
        }
        return all.stream()
                .filter(f -> f.getEquipment().stream()
                        .anyMatch(e -> equipmentIds.contains(e.getId())))
                .toList();
    }

    @Transactional
    public Facility setEquipment(Long facilityId, List<Long> equipmentIds) {
        Facility facility = getFacilityById(facilityId);
        facility.getEquipment().clear();
        if (equipmentIds != null) {
            for (Long eid : equipmentIds) {
                Equipment equipment = equipmentRepository.findById(eid)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Equipment", "id", eid));
                facility.getEquipment().add(equipment);
            }
        }
        return facilityRepository.save(facility);
    }

    @Transactional
    public void deleteFacility(Long id) {

        Facility facility = getFacilityById(id);

        facilityRepository.delete(facility);
    }
}
