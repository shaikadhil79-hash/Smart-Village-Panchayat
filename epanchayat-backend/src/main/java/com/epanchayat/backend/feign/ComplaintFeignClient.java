
package com.epanchayat.backend.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.epanchayat.backend.dto.ComplaintDTO;
import com.epanchayat.backend.dto.PageResponse;

@FeignClient(name = "COMPLAINT-SERVICE")
public interface ComplaintFeignClient {

    @GetMapping("/api/complaints/citizen/{citizenId}")
    List<ComplaintDTO> getUserComplaints(@PathVariable("citizenId") String citizenId);

    @GetMapping("/api/complaints/officer/{officerId}")
    List<ComplaintDTO> getOfficerComplaints(@PathVariable("officerId") Long officerId);

    @GetMapping("/api/complaints")
    PageResponse<ComplaintDTO> getAllComplaints(@RequestParam("page") int page, @RequestParam("size") int size);
}
