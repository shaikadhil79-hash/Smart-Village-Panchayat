package com.EP.MasterData_Service.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.EP.MasterData_Service.dto.DistrictDTO;
import com.EP.MasterData_Service.dto.LocationDTO;
import com.EP.MasterData_Service.dto.PanchayatDTO;
import com.EP.MasterData_Service.dto.StateDTO;
import com.EP.MasterData_Service.dto.VillageDTO;
import com.EP.MasterData_Service.dto.WardDTO;
import com.EP.MasterData_Service.service.MasterService;

@RestController
@RequestMapping("/api/master")
@CrossOrigin("*") // optional for frontend
public class MasterController {

    @Autowired
    private MasterService masterService;

    // ================= STATE =================

    @GetMapping("/states")
    public ResponseEntity<List<StateDTO>> getAllStates() {
        return ResponseEntity.ok(masterService.getAllStates());
    }

    @GetMapping("/state/{id}")
    public ResponseEntity<StateDTO> getStateById(@PathVariable Long id) {
        return ResponseEntity.ok(masterService.getStateById(id));
    }

    // ================= DISTRICT =================

    @GetMapping("/districts/{stateId}")
    public ResponseEntity<List<DistrictDTO>> getDistrictsByState(@PathVariable Long stateId) {
        return ResponseEntity.ok(masterService.getDistrictsByState(stateId));
    }

    @GetMapping("/district/{id}")
    public ResponseEntity<DistrictDTO> getDistrictById(@PathVariable Long id) {
        return ResponseEntity.ok(masterService.getDistrictById(id));
    }

    // ================= PANCHAYAT =================

    @GetMapping("/panchayats/{districtId}")
    public ResponseEntity<List<PanchayatDTO>> getPanchayatsByDistrict(@PathVariable Long districtId) {
        return ResponseEntity.ok(masterService.getPanchayatsByDistrict(districtId));
    }

    @GetMapping("/panchayat/{id}")
    public ResponseEntity<PanchayatDTO> getPanchayatById(@PathVariable Long id) {
        return ResponseEntity.ok(masterService.getPanchayatById(id));
    }

    // ================= VILLAGE =================

    @GetMapping("/villages/{panchayatId}")
    public ResponseEntity<List<VillageDTO>> getVillagesByPanchayat(@PathVariable Long panchayatId) {
        return ResponseEntity.ok(masterService.getVillagesByPanchayat(panchayatId));
    }

    @GetMapping("/village/{id}")
    public ResponseEntity<VillageDTO> getVillageById(@PathVariable Long id) {
        return ResponseEntity.ok(masterService.getVillageById(id));
    }

    // ================= WARD =================

    @GetMapping("/wards/{villageId}")
    public ResponseEntity<List<WardDTO>> getWardsByVillage(@PathVariable Long villageId) {
        return ResponseEntity.ok(masterService.getWardsByVillage(villageId));
    }

    @GetMapping("/ward/{id}")
    public ResponseEntity<WardDTO> getWardById(@PathVariable Long id) {
        return ResponseEntity.ok(masterService.getWardById(id));
    }

    // ================= 🔥 FULL LOCATION =================

    @GetMapping("/location/full/{wardId}")
    public ResponseEntity<LocationDTO> getFullLocation(@PathVariable Long wardId) {
        return ResponseEntity.ok(masterService.getFullLocationByWardId(wardId));
    }
}