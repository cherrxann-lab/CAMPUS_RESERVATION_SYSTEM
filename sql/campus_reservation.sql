
-- ============================================================
-- CAMPUS RESERVATION SYSTEM
-- Database schema and initial facility data
-- ============================================================
-- Safe setup script:
-- 1. Creates the database if it does not exist.
-- 2. Creates tables if they do not exist.
-- 3. Inserts the 32 initial facilities without overwriting
--    existing facility records.
-- 4. Does NOT drop tables or delete existing data.
--
-- Run this script on a fresh database for initial setup.
-- Existing application databases can be updated by Hibernate
-- when spring.jpa.hibernate.ddl-auto=update is enabled.
-- ============================================================

CREATE DATABASE IF NOT EXISTS campus_reservation;
USE campus_reservation;

-- ============================================================
-- 1. USER TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS `user` (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_email (email)
) ENGINE = InnoDB;

-- ============================================================
-- 2. FACILITY TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS facility (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    type VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    capacity INT NOT NULL,
    available BIT(1) NOT NULL DEFAULT b'1',
    PRIMARY KEY (id)
) ENGINE = InnoDB;

-- ============================================================
-- 3. RESERVATION TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS reservation (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    facility_id BIGINT NOT NULL,
    start_time DATETIME(6) NOT NULL,
    end_time DATETIME(6) NOT NULL,
    purpose VARCHAR(1000) NOT NULL,
    status VARCHAR(255) NOT NULL,
    decision_reason VARCHAR(1000) DEFAULT NULL,
    cancellation_reason VARCHAR(1000) DEFAULT NULL,
    created_at DATETIME(6) NOT NULL,

    PRIMARY KEY (id),

    KEY idx_reservation_facility_window
        (facility_id, start_time, end_time),

    KEY idx_reservation_status (status),
    KEY idx_reservation_user (user_id),

    CONSTRAINT fk_reservation_user
        FOREIGN KEY (user_id)
        REFERENCES `user` (id),

    CONSTRAINT fk_reservation_facility
        FOREIGN KEY (facility_id)
        REFERENCES facility (id)
) ENGINE = InnoDB;

-- ============================================================
-- 4. PROFILE PHOTO TABLE
-- ============================================================
-- One photo per user. photo_data holds a base64 data URL.
-- ============================================================

CREATE TABLE IF NOT EXISTS profile_photos (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    photo_data MEDIUMTEXT NOT NULL,
    content_type VARCHAR(100) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_profile_photos_user (user_id),

    CONSTRAINT fk_profile_photos_user
        FOREIGN KEY (user_id)
        REFERENCES `user` (id)
        ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- 5. INITIAL FACILITY DATA (32 FACILITIES)
-- ============================================================
-- INSERT IGNORE prevents existing IDs from being overwritten.
-- ============================================================

INSERT IGNORE INTO facility
(id, name, description, type, location, capacity, available)
VALUES

-- Original facilities
(1, 'Computer Laboratory',
    'Laboratory for computer classes and activities',
    'LABORATORY', 'Building A, Room 101', 40, b'1'),

(2, 'Conference Room',
    'Room for meetings and academic discussions',
    'CONFERENCE_ROOM', 'Administration Building, Room 201', 20, b'1'),

(3, 'Pickleball Court',
    'Court for pickleball activities.',
    'PICKLEBALL_COURT', 'Sports Complex', 4, b'1'),

(4, 'Audio-Visual Room',
    'Room equipped for presentations and seminars',
    'AUDIO_VISUAL_ROOM', 'Building B, Room 105', 50, b'1'),

-- New Building classrooms
(5, 'NB 101', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 101', 40, b'1'),
(6, 'NB 102', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 102', 40, b'1'),
(7, 'NB 103', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 103', 40, b'1'),
(8, 'NB 104', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 104', 40, b'1'),
(9, 'NB 105', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 105', 40, b'1'),
(10, 'NB 201', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 201', 40, b'1'),
(11, 'NB 202', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 202', 40, b'1'),
(12, 'NB 203', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 203', 40, b'1'),
(13, 'NB 204', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 204', 40, b'1'),
(14, 'NB 205', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 205', 40, b'1'),
(15, 'NB 301', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 301', 40, b'1'),
(16, 'NB 302', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 302', 40, b'1'),
(17, 'NB 303', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 303', 40, b'1'),
(18, 'NB 304', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 304', 40, b'1'),
(19, 'NB 305', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 305', 40, b'1'),
(20, 'NB 401', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 401', 40, b'1'),
(21, 'NB 402', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 402', 40, b'1'),
(22, 'NB 403', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 403', 40, b'1'),
(23, 'NB 404', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 404', 40, b'1'),
(24, 'NB 405', 'Classroom for academic activities and discussions.',
    'CLASSROOM', 'New Building, NB 405', 40, b'1'),

-- Sports courts
(65, 'Volleyball Court', 'Court for volleyball activities.',
    'VOLLEYBALL_COURT', 'Sports Complex', 12, b'1'),
(66, 'Basketball Court', 'Court for basketball activities.',
    'BASKETBALL_COURT', 'Sports Complex', 10, b'1'),
(67, 'Tennis Court', 'Court for tennis activities.',
    'TENNIS_COURT', 'Sports Complex', 4, b'1'),

-- Lecture rooms
(68, 'Lecture Room', 'Lecture room for academic classes.',
    'LECTURE_ROOM', 'LR 101', 40, b'1'),
(69, 'Lecture Room', 'Lecture room for academic classes.',
    'LECTURE_ROOM', 'LR 102', 40, b'1'),
(70, 'Lecture Room', 'Lecture room for academic classes.',
    'LECTURE_ROOM', 'LR 103', 40, b'1'),
(71, 'Lecture Room', 'Lecture room for academic classes.',
    'LECTURE_ROOM', 'LR 104', 40, b'1'),
(72, 'Lecture Room', 'Lecture room for academic classes.',
    'LECTURE_ROOM', 'LR 105', 40, b'1');

-- ============================================================
-- 6. VERIFY DATABASE SETUP
-- ============================================================

SELECT DATABASE() AS selected_database;

SELECT COUNT(*) AS total_facilities
FROM facility;

SELECT id, name, type, location, capacity, available
FROM facility
ORDER BY id;

SHOW TABLES;
