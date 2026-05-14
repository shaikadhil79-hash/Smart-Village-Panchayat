package com.EP.MasterData_Service.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.EP.MasterData_Service.entity.Panchayat;


	@Repository
	public interface PanchayatRepo extends JpaRepository<Panchayat, Long> {

	    List<Panchayat> findByDistrictId(Long districtId);
	}


