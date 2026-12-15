package com.campus.reservation.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class SystemSettings {

    @Id
    private Long id = 1L;

    @Column(nullable = false)
    private String systemName = "CampusReserve";

    @Column(nullable = false)
    private boolean approvalRequired = true;

    @Column(nullable = false)
    private int maxActiveReservations = 3;

    @Column(nullable = false)
    private int advanceBookingDays = 30;

    @Column(nullable = false)
    private int maxReservationHours = 4;

    @Column(nullable = false)
    private boolean maintenanceMode = false;

    @Column(nullable = false)
    private String defaultTheme = "light";

    @Column(nullable = false)
    private boolean enableNotifications = true;

    @Column(nullable = false)
    private int maxHoursPerDay = 8;

    @Column(nullable = false)
    private int maxHoursPerWeek = 20;

    @Column(nullable = false)
    private int minLeadMinutes = 0;

    @Column(nullable = false)
    private int noShowGraceMinutes = 15;

    @Column(nullable = false)
    private int cancellationDeadlineHours = 2;

    @Column(nullable = false)
    private String operatingHours = "08:00-18:00";

    @Column(nullable = false)
    private String bookingDays = "MON,TUE,WED,THU,FRI,SAT";

    public SystemSettings() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSystemName() { return systemName; }
    public void setSystemName(String systemName) { this.systemName = systemName; }

    public boolean isApprovalRequired() { return approvalRequired; }
    public void setApprovalRequired(boolean approvalRequired) { this.approvalRequired = approvalRequired; }

    public int getMaxActiveReservations() { return maxActiveReservations; }
    public void setMaxActiveReservations(int maxActiveReservations) { this.maxActiveReservations = maxActiveReservations; }

    public int getAdvanceBookingDays() { return advanceBookingDays; }
    public void setAdvanceBookingDays(int advanceBookingDays) { this.advanceBookingDays = advanceBookingDays; }

    public int getMaxReservationHours() { return maxReservationHours; }
    public void setMaxReservationHours(int maxReservationHours) { this.maxReservationHours = maxReservationHours; }

    public boolean isMaintenanceMode() { return maintenanceMode; }
    public void setMaintenanceMode(boolean maintenanceMode) { this.maintenanceMode = maintenanceMode; }

    public String getDefaultTheme() { return defaultTheme; }
    public void setDefaultTheme(String defaultTheme) { this.defaultTheme = defaultTheme; }

    public boolean isEnableNotifications() { return enableNotifications; }
    public void setEnableNotifications(boolean enableNotifications) { this.enableNotifications = enableNotifications; }

    public int getMaxHoursPerDay() { return maxHoursPerDay; }
    public void setMaxHoursPerDay(int maxHoursPerDay) { this.maxHoursPerDay = maxHoursPerDay; }

    public int getMaxHoursPerWeek() { return maxHoursPerWeek; }
    public void setMaxHoursPerWeek(int maxHoursPerWeek) { this.maxHoursPerWeek = maxHoursPerWeek; }

    public int getMinLeadMinutes() { return minLeadMinutes; }
    public void setMinLeadMinutes(int minLeadMinutes) { this.minLeadMinutes = minLeadMinutes; }

    public int getNoShowGraceMinutes() { return noShowGraceMinutes; }
    public void setNoShowGraceMinutes(int noShowGraceMinutes) { this.noShowGraceMinutes = noShowGraceMinutes; }

    public int getCancellationDeadlineHours() { return cancellationDeadlineHours; }
    public void setCancellationDeadlineHours(int cancellationDeadlineHours) { this.cancellationDeadlineHours = cancellationDeadlineHours; }

    public String getOperatingHours() { return operatingHours; }
    public void setOperatingHours(String operatingHours) { this.operatingHours = operatingHours; }

    public String getBookingDays() { return bookingDays; }
    public void setBookingDays(String bookingDays) { this.bookingDays = bookingDays; }
}
