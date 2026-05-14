package com.panchayat.smartvillage.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "ai-service-client", url = "${ai.service.url:http://localhost:8081}")
public interface AiServiceClient {

    @PostMapping(value = "/ai/categorize", consumes = MediaType.TEXT_PLAIN_VALUE)
    String categorize(@RequestBody String text);
}
