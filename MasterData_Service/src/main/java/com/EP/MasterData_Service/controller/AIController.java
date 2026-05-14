package com.EP.MasterData_Service.controller;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.EP.MasterData_Service.service.AIService;

@RestController
@RequestMapping("/ai")
@CrossOrigin("*")
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping(value = "/categorize", consumes = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<String> categorize(@RequestBody String text) {
        return ResponseEntity.ok(aiService.categorize(text));
    }
}
