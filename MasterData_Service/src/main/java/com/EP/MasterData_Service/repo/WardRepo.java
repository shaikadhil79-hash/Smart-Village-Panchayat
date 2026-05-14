package com.EP.MasterData_Service.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.EP.MasterData_Service.entity.Ward;



	@Repository
	public interface WardRepo extends JpaRepository<Ward, Long> {

	    List<Ward> findByVillageId(Long villageId);
	}

