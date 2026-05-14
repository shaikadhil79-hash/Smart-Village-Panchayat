package com.EP.MasterData_Service.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.EP.MasterData_Service.entity.Village;


	
	@Repository
	public interface VillageRepo extends JpaRepository<Village, Long> {

	    List<Village> findByPanchayatId(Long panchayatId);
	}


