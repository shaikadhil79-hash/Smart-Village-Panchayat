package com.panchayat.smartvillage.service;

import com.panchayat.smartvillage.dto.ComplaintAiAnalysisDTO;

public interface AIService {

    ComplaintAiAnalysisDTO analyzeComplaint(String complaintText);
}
