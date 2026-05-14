package com.EP.MasterData_Service.service;

import java.util.List;

import com.EP.MasterData_Service.dto.DistrictDTO;
import com.EP.MasterData_Service.dto.LocationDTO;
import com.EP.MasterData_Service.dto.PanchayatDTO;
import com.EP.MasterData_Service.dto.StateDTO;
import com.EP.MasterData_Service.dto.VillageDTO;
import com.EP.MasterData_Service.dto.WardDTO;



public interface MasterService {

    // 🌍 State
    List<StateDTO> getAllStates();
    StateDTO getStateById(Long id);

    // 🏙️ District
    List<DistrictDTO> getDistrictsByState(Long stateId);
    DistrictDTO getDistrictById(Long id);

    // 🏡 Panchayat
    List<PanchayatDTO> getPanchayatsByDistrict(Long districtId);
    PanchayatDTO getPanchayatById(Long id);

    // 🏘️ Village
    List<VillageDTO> getVillagesByPanchayat(Long panchayatId);
    VillageDTO getVillageById(Long id);

    // 🧭 Ward
    List<WardDTO> getWardsByVillage(Long villageId);
    WardDTO getWardById(Long id);

    // 🔥 Optimized API (VERY IMPORTANT)
    LocationDTO getFullLocationByWardId(Long wardId);
}