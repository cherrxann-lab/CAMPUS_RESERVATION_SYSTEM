package com.campus.reservation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@org.springframework.scheduling.annotation.EnableScheduling
@SpringBootApplication
public class CampusReservationSystemApplication {

	public static void main(String[] args) {
		SpringApplication.run(CampusReservationSystemApplication.class, args);
	}

}
