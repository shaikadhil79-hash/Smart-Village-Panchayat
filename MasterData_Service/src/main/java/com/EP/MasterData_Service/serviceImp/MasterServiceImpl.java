package com.EP.MasterData_Service.serviceImp;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.EP.MasterData_Service.dto.DistrictDTO;
import com.EP.MasterData_Service.dto.LocationDTO;
import com.EP.MasterData_Service.dto.PanchayatDTO;
import com.EP.MasterData_Service.dto.StateDTO;
import com.EP.MasterData_Service.dto.VillageDTO;
import com.EP.MasterData_Service.dto.WardDTO;
import com.EP.MasterData_Service.entity.District;
import com.EP.MasterData_Service.entity.Panchayat;
import com.EP.MasterData_Service.entity.State;
import com.EP.MasterData_Service.entity.Village;
import com.EP.MasterData_Service.entity.Ward;
import com.EP.MasterData_Service.repo.DistrictRepo;
import com.EP.MasterData_Service.repo.PanchayatRepo;
import com.EP.MasterData_Service.repo.StateRepo;
import com.EP.MasterData_Service.repo.VillageRepo;
import com.EP.MasterData_Service.repo.WardRepo;
import com.EP.MasterData_Service.service.MasterService;

@Service
public class MasterServiceImpl implements MasterService {

    @Autowired
    private StateRepo stateRepository;

    @Autowired
    private DistrictRepo districtRepository;

    @Autowired
    private PanchayatRepo panchayatRepository;

    @Autowired
    private VillageRepo villageRepository;

    @Autowired
    private WardRepo wardRepository;

    // ================= STATE =================
    @Override
    public List<StateDTO> getAllStates() {
        return stateRepository.findAll()
                .stream()
                .map(s -> {
                    StateDTO dto = new StateDTO();
                    dto.setId(s.getId());
                    dto.setName(s.getName());
                    return dto;
                }).toList();
    }

    @Override
    public StateDTO getStateById(Long id) {
        @SuppressWarnings("null")
        State s = stateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("State not found"));

        StateDTO dto = new StateDTO();
        dto.setId(s.getId());
        dto.setName(s.getName());
        return dto;
    }

    // ================= DISTRICT =================
    @Override
    public List<DistrictDTO> getDistrictsByState(Long stateId) {
        return districtRepository.findByStateId(stateId)
                .stream()
                .map(d -> {
                    DistrictDTO dto = new DistrictDTO();
                    dto.setId(d.getId());
                    dto.setName(d.getName());
                    dto.setStateId(stateId);
                    dto.setStateName(d.getState().getName());
                    return dto;
                }).toList();
    }

    @Override
    public DistrictDTO getDistrictById(Long id) {
        @SuppressWarnings("null")
        District d = districtRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("District not found"));

        DistrictDTO dto = new DistrictDTO();
        dto.setId(d.getId());
        dto.setName(d.getName());
        dto.setStateId(d.getState().getId());
        dto.setStateName(d.getState().getName());
        return dto;
    }

    // ================= PANCHAYAT =================
    @Override
    public List<PanchayatDTO> getPanchayatsByDistrict(Long districtId) {
        return panchayatRepository.findByDistrictId(districtId)
                .stream()
                .map(p -> {
                    PanchayatDTO dto = new PanchayatDTO();
                    dto.setId(p.getId());
                    dto.setName(p.getName());
                    dto.setDistrictId(districtId);
                    dto.setDistrictName(p.getDistrict().getName());
                    return dto;
                }).toList();
    }

    @Override
    public PanchayatDTO getPanchayatById(Long id) {
        @SuppressWarnings("null")
        Panchayat p = panchayatRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Panchayat not found"));

        PanchayatDTO dto = new PanchayatDTO();
        dto.setId(p.getId());
        dto.setName(p.getName());
        dto.setDistrictId(p.getDistrict().getId());
        dto.setDistrictName(p.getDistrict().getName());
        return dto;
    }

    // ================= VILLAGE =================
    @Override
    public List<VillageDTO> getVillagesByPanchayat(Long panchayatId) {
        return villageRepository.findByPanchayatId(panchayatId)
                .stream()
                .map(v -> {
                    VillageDTO dto = new VillageDTO();
                    dto.setId(v.getId());
                    dto.setName(v.getName());
                    dto.setPanchayatId(panchayatId);
                    dto.setPanchayatName(v.getPanchayat().getName());
                    return dto;
                }).toList();
    }

    @Override
    public VillageDTO getVillageById(Long id) {
        @SuppressWarnings("null")
        Village v = villageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Village not found"));

        VillageDTO dto = new VillageDTO();
        dto.setId(v.getId());
        dto.setName(v.getName());
        dto.setPanchayatId(v.getPanchayat().getId());
        dto.setPanchayatName(v.getPanchayat().getName());
        return dto;
    }

    // ================= WARD =================
    @Override
    public List<WardDTO> getWardsByVillage(Long villageId) {
        return wardRepository.findByVillageId(villageId)
                .stream()
                .map(w -> {
                    WardDTO dto = new WardDTO();
                    dto.setId(w.getId());
                    dto.setName(w.getName());
                    dto.setVillageId(villageId);
                    dto.setVillageName(w.getVillage().getName());
                    return dto;
                }).toList();
    }

    @Override
    public WardDTO getWardById(Long id) {
        @SuppressWarnings("null")
        Ward w = wardRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ward not found"));

        WardDTO dto = new WardDTO();
        dto.setId(w.getId());
        dto.setName(w.getName());
        dto.setVillageId(w.getVillage().getId());
        dto.setVillageName(w.getVillage().getName());
        return dto;
    }

    // ================= 🔥 FULL LOCATION =================
    @Override
    public LocationDTO getFullLocationByWardId(Long wardId) {

        @SuppressWarnings("null")
        Ward ward = wardRepository.findById(wardId)
                .orElseThrow(() -> new RuntimeException("Ward not found"));

        Village village = ward.getVillage();
        Panchayat panchayat = village.getPanchayat();
        District district = panchayat.getDistrict();
        State state = district.getState();

        LocationDTO dto = new LocationDTO();
        dto.setWardId(ward.getId());
        dto.setVillageId(village.getId());
        dto.setPanchayatId(panchayat.getId());
        dto.setDistrictId(district.getId());
        dto.setStateId(state.getId());
        dto.setWardName(ward.getName());
        dto.setVillageName(village.getName());
        dto.setPanchayatName(panchayat.getName());
        dto.setDistrictName(district.getName());
        dto.setStateName(state.getName());

        return dto;
    }
}
