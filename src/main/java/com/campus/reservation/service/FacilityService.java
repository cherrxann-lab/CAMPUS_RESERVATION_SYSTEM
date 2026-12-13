
package com.campus.reservation.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.exception.ResourceNotFoundException;
import com.campus.reservation.model.Facility;
import com.campus.reservation.repository.FacilityRepository;

@Service
public class FacilityService {

    private final FacilityRepository facilityRepository;

    public FacilityService(FacilityRepository facilityRepository) {
        this.facilityRepository = facilityRepository;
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

        return facilityRepository.save(facility);
    }

    @Transactional
    public void deleteFacility(Long id) {

        Facility facility = getFacilityById(id);

        facilityRepository.delete(facility);
    }
}
