package com.campus.reservation.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.campus.reservation.model.Facility;
import com.campus.reservation.model.User;
import com.campus.reservation.repository.FacilityRepository;
import com.campus.reservation.repository.UserRepository;

@Component
@Profile("local")
public class DevDataSeeder implements ApplicationRunner {

    private final FacilityRepository facilityRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(
            FacilityRepository facilityRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.facilityRepository = facilityRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String hash = passwordEncoder.encode("Password123");

        // Seed demo users independently of facilities so accounts are created
        // even when rooms were seeded on a previous run.
        if (userRepository.findByEmail("admin@campus.edu").isEmpty()) {
            User admin = new User();
            admin.setFullName("System Administrator");
            admin.setEmail("admin@campus.edu");
            admin.setPassword(hash);
            admin.setRole(User.Role.ADMIN);
            userRepository.save(admin);
        }

        if (userRepository.findByEmail("maria.santos@campus.edu").isEmpty()) {
            User student = new User();
            student.setFullName("Maria Santos");
            student.setEmail("maria.santos@campus.edu");
            student.setPassword(hash);
            student.setRole(User.Role.STUDENT);
            userRepository.save(student);
        }

        if (userRepository.findByEmail("juan.delacruz@campus.edu").isEmpty()) {
            User faculty = new User();
            faculty.setFullName("Juan Dela Cruz");
            faculty.setEmail("juan.delacruz@campus.edu");
            faculty.setPassword(hash);
            faculty.setRole(User.Role.FACULTY);
            userRepository.save(faculty);
        }

        // Seed rooms only when none exist yet.
        if (facilityRepository.count() > 0) {
            return;
        }

        String[] varitaRooms = new String[25];
        for (int i = 0; i < 25; i++) {
            varitaRooms[i] = "Vb" + (101 + i);
        }
        String[] academicRooms = new String[25];
        for (int i = 0; i < 25; i++) {
            academicRooms[i] = "Ab" + (101 + i);
        }
        String[] comLabRooms = {"Cl1", "Cl2", "Cl3", "Cl4"};

        java.util.List<String[]> groups = new java.util.ArrayList<>();
        for (String r : varitaRooms) groups.add(new String[]{"Varita's Building", r});
        for (String r : academicRooms) groups.add(new String[]{"Academic Building", r});
        for (String r : comLabRooms) groups.add(new String[]{"Com lab", r});

        for (String[] g : groups) {
            String building = g[0];
            String room = g[1];
            Facility facility = new Facility();
            facility.setName(building + " - " + room);
            facility.setDescription("Room " + room + " in " + building);
            facility.setType("ROOM");
            facility.setBuilding(building);
            facility.setRoomNumber(room);
            facility.setLocation(building + ", Room " + room);
            facility.setCapacity(40);
            facility.setAvailable(true);
            facilityRepository.save(facility);
        }
    }
}