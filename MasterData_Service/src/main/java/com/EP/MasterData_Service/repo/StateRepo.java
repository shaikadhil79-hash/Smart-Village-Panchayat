package com.EP.MasterData_Service.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.EP.MasterData_Service.entity.State;


	@Repository
	public interface StateRepo extends JpaRepository<State, Long> {

	}


