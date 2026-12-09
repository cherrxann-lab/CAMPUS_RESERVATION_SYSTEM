-- Campus Reservation System - schema and seed data
--
-- Safe to run repeatedly: it drops and recreates the tables.
-- Hibernate (spring.jpa.hibernate.ddl-auto=update) creates the same schema when
-- the application starts, so this script is only needed to reset or seed the
-- database by hand.

CREATE DATABASE IF NOT EXISTS campus_reservation;
USE campus_reservation;

-- Dropped child-first to respect the foreign keys.
DROP TABLE IF EXISTS reservation;
DROP TABLE IF EXISTS facility;
DROP TABLE IF EXISTS `user`;

CREATE TABLE `user` (
    id        BIGINT       NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    email     VARCHAR(255) NOT NULL,
    password  VARCHAR(255) NOT NULL,
    role      VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_email (email)
) ENGINE = InnoDB;

CREATE TABLE facility (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    name        VARCHAR(255)  NOT NULL,
    description VARCHAR(1000) NOT NULL,
    type        VARCHAR(255)  NOT NULL,
    location    VARCHAR(255)  NOT NULL,
    capacity    INT           NOT NULL,
    available   BIT(1)        NOT NULL DEFAULT b'1',
    PRIMARY KEY (id)
) ENGINE = InnoDB;

CREATE TABLE reservation (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    user_id         BIGINT        NOT NULL,
    facility_id     BIGINT        NOT NULL,
    start_time      DATETIME(6)   NOT NULL,
    end_time        DATETIME(6)   NOT NULL,
    purpose         VARCHAR(1000) NOT NULL,
    status          VARCHAR(255)  NOT NULL,
    decision_reason VARCHAR(1000) DEFAULT NULL,
    created_at      DATETIME(6)   NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reservation_facility_window (facility_id, start_time, end_time),
    KEY idx_reservation_status (status),
    KEY idx_reservation_user (user_id),
    CONSTRAINT fk_reservation_user
        FOREIGN KEY (user_id) REFERENCES `user` (id),
    CONSTRAINT fk_reservation_facility
        FOREIGN KEY (facility_id) REFERENCES facility (id)
) ENGINE = InnoDB;

-- Demo accounts. Replace these passwords before using this anywhere real.
INSERT INTO `user` (full_name, email, password, role) VALUES
('System Administrator', 'admin@campus.edu', 'change-me', 'ADMIN'),
('Maria Santos', 'maria.santos@campus.edu', 'change-me', 'STUDENT');

-- `type` is required (NOT NULL) - it was missing from the original insert.
INSERT INTO facility (name, description, type, location, capacity, available) VALUES
('Computer Laboratory', 'Laboratory for computer classes and activities', 'LABORATORY', 'Building A, Room 101', 40, TRUE),
('Conference Room', 'Room for meetings and academic discussions', 'CONFERENCE_ROOM', 'Administration Building, Room 201', 20, TRUE),
('University Gymnasium', 'Indoor space for sports and school events', 'GYMNASIUM', 'Sports Complex', 200, TRUE),
('Audio-Visual Room', 'Room equipped for presentations and seminars', 'AUDIO_VISUAL_ROOM', 'Building B, Room 105', 50, TRUE);

SELECT * FROM `user`;
SELECT * FROM facility;
SELECT * FROM reservation;
