package com.campus.reservation.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
public class Facility {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Facility name is required")
    @Column(nullable = false)
    @Size(max = 255, message = "Facility name must be 255 characters or fewer")
    private String name;

    @NotBlank(message = "Facility description is required")
    @Column(nullable = false, length = 1000)
    @Size(max = 1000, message = "Facility description must be 1000 characters or fewer")
    private String description;

    @NotBlank(message = "Facility type is required")
    @Column(nullable = false)
    @Size(max = 255, message = "Facility type must be 255 characters or fewer")
    private String type;

    @NotBlank(message = "Facility location is required")
    @Column(nullable = false)
    @Size(max = 255, message = "Facility location must be 255 characters or fewer")
    private String location;

    @NotNull(message = "Facility capacity is required")
    @Min(value = 1, message = "Facility capacity must be at least 1")
    @Column(nullable = false)
    private Integer capacity;

    @Column(nullable = false)
    private boolean available = true;

    // Location detail used for maps and filtering.
    @Size(max = 255, message = "Building must be 255 characters or fewer")
    private String building;

    private Integer floor;

    @Size(max = 50, message = "Room number must be 50 characters or fewer")
    private String roomNumber;

    // Comma-separated accessibility features, e.g. "wheelchair,ramp,elevator".
    @Size(max = 500, message = "Accessibility features must be 500 characters or fewer")
    private String accessibilityFeatures;

    // Equipment available in this facility.
    @jakarta.persistence.ManyToMany(fetch = jakarta.persistence.FetchType.LAZY)
    @jakarta.persistence.JoinTable(
            name = "facility_equipment",
            joinColumns = @jakarta.persistence.JoinColumn(name = "facility_id"),
            inverseJoinColumns = @jakarta.persistence.JoinColumn(name = "equipment_id"))
    private java.util.Set<Equipment> equipment = new java.util.HashSet<>();

    public Facility() {
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public boolean isAvailable() {
        return available;
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public String getBuilding() {
        return building;
    }

    public void setBuilding(String building) {
        this.building = building;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

    public String getAccessibilityFeatures() {
        return accessibilityFeatures;
    }

    public void setAccessibilityFeatures(String accessibilityFeatures) {
        this.accessibilityFeatures = accessibilityFeatures;
    }

    public java.util.Set<Equipment> getEquipment() {
        return equipment;
    }

    public void setEquipment(java.util.Set<Equipment> equipment) {
        this.equipment = equipment;
    }
}
