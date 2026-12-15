package com.campus.reservation.service;

import java.util.List;
import java.util.Locale;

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
     * Returns only facilities marked as available and not archived.
     */
    public List<Facility> getAvailableFacilities() {
        return facilityRepository.findByAvailableTrueAndArchivedFalse();
    }

    public Facility getFacilityById(Long id) {
        return facilityRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Facility", "id", id));
    }

    @Transactional
    public Facility createFacility(Facility facility) {
        normalizeFacility(facility);

        boolean available = facility.isAvailable();
        String status = facility.getStatus();
        if (isUnavailableStatus(status)) {
            available = false;
        } else if (status == null || status.isBlank()) {
            status = available ? "AVAILABLE" : "UNAVAILABLE";
        }
        facility.setAvailable(available);
        facility.setStatus(status);
        facility.setArchived(false);

        return facilityRepository.save(facility);
    }

    @Transactional
    public Facility updateFacility(Long id, Facility updatedFacility) {

        Facility facility = getFacilityById(id);

        if (updatedFacility.getName() != null && !updatedFacility.getName().isBlank()) {
            facility.setName(updatedFacility.getName().trim());
        }
        if (updatedFacility.getDescription() != null && !updatedFacility.getDescription().isBlank()) {
            facility.setDescription(updatedFacility.getDescription().trim());
        }
        if (updatedFacility.getType() != null && !updatedFacility.getType().isBlank()) {
            facility.setType(updatedFacility.getType().trim());
        }
        if (updatedFacility.getLocation() != null && !updatedFacility.getLocation().isBlank()) {
            facility.setLocation(updatedFacility.getLocation().trim());
        }
        if (updatedFacility.getCapacity() != null) {
            facility.setCapacity(updatedFacility.getCapacity());
        }
        facility.setAvailable(updatedFacility.isAvailable());
        facility.setBuilding(updatedFacility.getBuilding());
        facility.setRoomNumber(updatedFacility.getRoomNumber());
        facility.setCategory(updatedFacility.getCategory());
        facility.setPhotoUrl(updatedFacility.getPhotoUrl());
        facility.setFloor(updatedFacility.getFloor());
        facility.setAmenities(updatedFacility.getAmenities());
        facility.setOperatingHours(updatedFacility.getOperatingHours());
        facility.setBookingDays(updatedFacility.getBookingDays());
        facility.setMaxDurationMinutes(updatedFacility.getMaxDurationMinutes());
        facility.setMinAdvanceMinutes(updatedFacility.getMinAdvanceMinutes());
        facility.setArchived(updatedFacility.isArchived());
        String status = updatedFacility.getStatus();
        if (status == null || status.isBlank()) {
            status = facility.isAvailable() ? "AVAILABLE" : "UNAVAILABLE";
        }
        if (isUnavailableStatus(status)) {
            facility.setAvailable(false);
        }
        facility.setStatus(status);

        normalizeFacility(facility);
        return facilityRepository.save(facility);
    }

    @Transactional
    public Facility setAvailability(Long id, boolean available) {
        Facility facility = getFacilityById(id);
        facility.setAvailable(available);
        facility.setStatus(available ? "AVAILABLE" : "UNAVAILABLE");
        return facilityRepository.save(facility);
    }

    @Transactional
    public Facility setArchived(Long id, boolean archived) {
        Facility facility = getFacilityById(id);
        facility.setArchived(archived);
        if (archived) {
            facility.setAvailable(false);
            facility.setStatus("UNAVAILABLE");
        } else {
            facility.setAvailable(true);
            facility.setStatus("AVAILABLE");
        }
        return facilityRepository.save(facility);
    }

    private void normalizeFacility(Facility facility) {
        if (facility.getType() == null || facility.getType().isBlank()) {
            facility.setType((facility.getCategory() != null && !facility.getCategory().isBlank())
                    ? facility.getCategory()
                    : "CLASSROOM");
        }
        if (facility.getCategory() == null || facility.getCategory().isBlank()) {
            facility.setCategory(facility.getType());
        }
        if (facility.getDescription() == null || facility.getDescription().isBlank()) {
            facility.setDescription(facility.getName());
        }
        if (facility.getLocation() == null || facility.getLocation().isBlank()) {
            String building = facility.getBuilding() == null ? "" : facility.getBuilding().trim();
            String room = facility.getRoomNumber() == null ? "" : facility.getRoomNumber().trim();
            String location = building;
            if (!room.isEmpty()) {
                location = location.isEmpty() ? room : location + ", Room " + room;
            }
            facility.setLocation(location.isEmpty() ? "Campus" : location);
        }
        if (facility.getOperatingHours() == null || facility.getOperatingHours().isBlank()) {
            facility.setOperatingHours("08:00-18:00");
        }
        if (facility.getBookingDays() == null || facility.getBookingDays().isBlank()) {
            facility.setBookingDays("MON,TUE,WED,THU,FRI,SAT");
        }
    }

    private boolean isUnavailableStatus(String status) {
        if (status == null) {
            return false;
        }
        String normalized = status.trim().toUpperCase(Locale.ROOT);
        return normalized.equals("UNAVAILABLE")
                || normalized.equals("DISABLED")
                || normalized.equals("ARCHIVED");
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
