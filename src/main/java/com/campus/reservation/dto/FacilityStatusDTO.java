package com.campus.reservation.dto;

import com.campus.reservation.model.Facility;

public class FacilityStatusDTO {

    private Long id;
    private String name;
    private String roomId;
    private String description;
    private String type;
    private String category;
    private String location;
    private String building;
    private Integer floor;
    private Integer capacity;
    private boolean available;
    private String status;
    private boolean archived;
    private String photoUrl;
    private String operatingHours;
    private String bookingDays;
    private String amenities;
    private String accessibilityFeatures;

    private String currentStatus;
    private String statusLabel;
    private ReservationResponseDTO nextReservation;
    private ReservationResponseDTO activeReservation;
    private String maintenanceNote;

    public static FacilityStatusDTO fromFacility(Facility facility) {
        FacilityStatusDTO dto = new FacilityStatusDTO();
        dto.id = facility.getId();
        dto.name = facility.getName();
        dto.roomId = (facility.getRoomNumber() != null && !facility.getRoomNumber().isBlank())
                ? facility.getRoomNumber()
                : String.valueOf(facility.getId());
        dto.description = facility.getDescription();
        dto.type = facility.getType();
        dto.category = (facility.getCategory() != null && !facility.getCategory().isBlank())
                ? facility.getCategory()
                : facility.getType();
        dto.location = facility.getLocation();
        dto.building = facility.getBuilding();
        dto.floor = facility.getFloor();
        dto.capacity = facility.getCapacity();
        dto.available = facility.isAvailable();
        dto.status = facility.getStatus();
        dto.archived = facility.isArchived();
        dto.photoUrl = facility.getPhotoUrl();
        dto.operatingHours = facility.getOperatingHours();
        dto.bookingDays = facility.getBookingDays();
        dto.amenities = facility.getAmenities();
        dto.accessibilityFeatures = facility.getAccessibilityFeatures();
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public Integer getFloor() { return floor; }
    public void setFloor(Integer floor) { this.floor = floor; }

    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }

    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isArchived() { return archived; }
    public void setArchived(boolean archived) { this.archived = archived; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public String getOperatingHours() { return operatingHours; }
    public void setOperatingHours(String operatingHours) { this.operatingHours = operatingHours; }

    public String getBookingDays() { return bookingDays; }
    public void setBookingDays(String bookingDays) { this.bookingDays = bookingDays; }

    public String getAmenities() { return amenities; }
    public void setAmenities(String amenities) { this.amenities = amenities; }

    public String getAccessibilityFeatures() { return accessibilityFeatures; }
    public void setAccessibilityFeatures(String accessibilityFeatures) { this.accessibilityFeatures = accessibilityFeatures; }

    public String getCurrentStatus() { return currentStatus; }
    public void setCurrentStatus(String currentStatus) { this.currentStatus = currentStatus; }

    public String getStatusLabel() { return statusLabel; }
    public void setStatusLabel(String statusLabel) { this.statusLabel = statusLabel; }

    public ReservationResponseDTO getNextReservation() { return nextReservation; }
    public void setNextReservation(ReservationResponseDTO nextReservation) { this.nextReservation = nextReservation; }

    public ReservationResponseDTO getActiveReservation() { return activeReservation; }
    public void setActiveReservation(ReservationResponseDTO activeReservation) { this.activeReservation = activeReservation; }

    public String getMaintenanceNote() { return maintenanceNote; }
    public void setMaintenanceNote(String maintenanceNote) { this.maintenanceNote = maintenanceNote; }
}
