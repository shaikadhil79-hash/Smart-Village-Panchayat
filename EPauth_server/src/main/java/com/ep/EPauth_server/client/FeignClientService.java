package com.ep.EPauth_server.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.ep.EPauth_server.dto.DistrictDTO;
import com.ep.EPauth_server.dto.LocationDTO;
import com.ep.EPauth_server.dto.PanchayatDTO;
import com.ep.EPauth_server.dto.StateDTO;
import com.ep.EPauth_server.dto.VillageDTO;
import com.ep.EPauth_server.dto.WardDTO;

@FeignClient(name = "MASTER-SERVICE")
	public interface FeignClientService {
	
	@GetMapping("/api/master/location/full/{wardId}")
	LocationDTO getFullLocation(@PathVariable Long wardId);

	    @GetMapping("/api/master/state/{id}")
	    StateDTO getStateById(@PathVariable Long id);

	    @GetMapping("/api/master/district/{id}")
	    DistrictDTO getDistrictById(@PathVariable Long id);

	    @GetMapping("/api/master/panchayat/{id}")
	    PanchayatDTO getPanchayatById(@PathVariable Long id);

	    @GetMapping("/api/master/village/{id}")
	    VillageDTO getVillageById(@PathVariable Long id);

	    @GetMapping("/api/master/ward/{id}")
	    WardDTO getWardById(@PathVariable Long id);

	
	}