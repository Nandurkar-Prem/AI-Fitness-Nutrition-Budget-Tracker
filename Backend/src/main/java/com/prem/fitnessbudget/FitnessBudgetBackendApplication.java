package com.prem.fitnessbudget;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FitnessBudgetBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(FitnessBudgetBackendApplication.class, args);
	}

}
