package com.ep.can_number;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class CanNumberApplication {

	public static void main(String[] args) {
		SpringApplication.run(CanNumberApplication.class, args);
	}

}
