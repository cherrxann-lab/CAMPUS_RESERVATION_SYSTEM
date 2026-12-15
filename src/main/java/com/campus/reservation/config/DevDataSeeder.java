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
        if (facilityRepository.count() > 0) {
            return;
        }

        String hash = passwordEncoder.encode("Password123");

        User admin = new User();
        admin.setFullName("System Administrator");
        admin.setEmail("admin@campus.edu");
        admin.setPassword(hash);
        admin.setRole(User.Role.ADMIN);
        userRepository.save(admin);

        User student = new User();
        student.setFullName("Maria Santos");
        student.setEmail("maria.santos@campus.edu");
        student.setPassword(hash);
        student.setRole(User.Role.STUDENT);
        userRepository.save(student);

        User faculty = new User();
        faculty.setFullName("Juan Dela Cruz");
        faculty.setEmail("juan.delacruz@campus.edu");
        faculty.setPassword(hash);
        faculty.setRole(User.Role.FACULTY);
        userRepository.save(faculty);

        String[][] facilities = {
            {"Computer Laboratory", "Laboratory for computer classes", "LABORATORY", "ABC", "108", "40"},
            {"Conference Room", "Room for meetings", "CONFERENCE_ROOM", "CB", "201", "20"},
            {"University Gymnasium", "Indoor space for sports", "GYMNASIUM", "MCGAA", "", "200"},
            {"Audio-Visual Room", "Room for presentations", "AUDIO_VISUAL_ROOM", "ABa", "101", "50"}
        };

        for (String[] f : facilities) {
            Facility facility = new Facility();
            facility.setName(f[0]);
            facility.setDescription(f[1]);
            facility.setType(f[2]);
            facility.setBuilding(f[3]);
            facility.setRoomNumber(f[4]);
            facility.setLocation(f[3] + (f[4].isEmpty() ? "" : ", Room " + f[4]));
            facility.setCapacity(Integer.parseInt(f[5]));
            facility.setAvailable(true);
            facilityRepository.save(facility);
        }
    }
}
