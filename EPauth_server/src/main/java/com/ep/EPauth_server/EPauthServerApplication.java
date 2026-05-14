package com.ep.EPauth_server;

import org.springframework.boot.SpringApplication;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class EPauthServerApplication {

	public static void main(String[] args) {
		SpringApplication.run(EPauthServerApplication.class, args);
	}

}
