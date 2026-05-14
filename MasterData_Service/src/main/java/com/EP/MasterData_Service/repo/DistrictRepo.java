package com.EP.MasterData_Service.repo;

import java.util.List;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.EP.MasterData_Service.entity.District;


	@Repository
	public interface DistrictRepo extends JpaRepository<District, Long> {

	    List<District> findByStateId(Long stateId);
	}


