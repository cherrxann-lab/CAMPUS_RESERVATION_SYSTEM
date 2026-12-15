
package com.campus.reservation.dto;

import java.time.LocalDateTime;

import com.campus.reservation.model.Reservation;

public class ReservationResponseDTO {

    private Long id;
    private Long facilityId;
    private String facilityName;
    private Long userId;
    private String userName;
    private String userEmail;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String purpose;
    private Reservation.Status status;
    private LocalDateTime createdAt;
    private String decisionReason;
    private String cancellationReason;
    private Integer attendees;
    private String changeRequest;
    private java.time.LocalDateTime checkedInAt;
    private java.time.LocalDateTime checkedOutAt;

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getFacilityId() {
        return facilityId;
    }

    public void setFacilityId(Long facilityId) {
        this.facilityId = facilityId;
    }

    public String getFacilityName() {
        return facilityName;
    }

    public void setFacilityName(String facilityName) {
        this.facilityName = facilityName;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public Reservation.Status getStatus() {
        return status;
    }

    public void setStatus(Reservation.Status status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getDecisionReason() {
        return decisionReason;
    }

    public void setDecisionReason(String decisionReason) {
        this.decisionReason = decisionReason;
    }

    public String getCancellationReason() {
        return cancellationReason;
    }

    public void setCancellationReason(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public Integer getAttendees() { return attendees; }
    public void setAttendees(Integer attendees) { this.attendees = attendees; }

    public String getChangeRequest() { return changeRequest; }
    public void setChangeRequest(String changeRequest) { this.changeRequest = changeRequest; }

    public java.time.LocalDateTime getCheckedInAt() { return checkedInAt; }
    public void setCheckedInAt(java.time.LocalDateTime checkedInAt) { this.checkedInAt = checkedInAt; }

    public java.time.LocalDateTime getCheckedOutAt() { return checkedOutAt; }
    public void setCheckedOutAt(java.time.LocalDateTime checkedOutAt) { this.checkedOutAt = checkedOutAt; }

    // Converts a Reservation entity into a response DTO.
    public static ReservationResponseDTO fromEntity(Reservation reservation) {

        ReservationResponseDTO dto = new ReservationResponseDTO();

        dto.setId(reservation.getId());
        dto.setFacilityId(reservation.getFacility().getId());
        dto.setFacilityName(reservation.getFacility().getName());
        dto.setUserId(reservation.getUser().getId());
        dto.setUserName(reservation.getUser().getFullName());
        dto.setUserEmail(reservation.getUser().getEmail());
        dto.setStartTime(reservation.getStartTime());
        dto.setEndTime(reservation.getEndTime());
        dto.setPurpose(reservation.getPurpose());
        dto.setStatus(reservation.getStatus());
        dto.setCreatedAt(reservation.getCreatedAt());
        dto.setDecisionReason(reservation.getDecisionReason());
        dto.setCancellationReason(reservation.getCancellationReason());
        dto.setAttendees(reservation.getAttendees());
        dto.setChangeRequest(reservation.getChangeRequest());
        dto.setCheckedInAt(reservation.getCheckedInAt());
        dto.setCheckedOutAt(reservation.getCheckedOutAt());

        return dto;
    }
}
