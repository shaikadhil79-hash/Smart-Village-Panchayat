package com.epanchayat.backend.config;



import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;

@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {

        return new RequestInterceptor() {
            @Override
            public void apply(RequestTemplate template) {

                RequestAttributes requestAttributes =
                        RequestContextHolder.getRequestAttributes();

                if (requestAttributes == null) {
                    return;
                }

                HttpServletRequest request =
                        ((ServletRequestAttributes) requestAttributes).getRequest();

                String authorizationHeader =
                        request.getHeader("Authorization");

                if (authorizationHeader != null) {
                    template.header("Authorization", authorizationHeader);
                }
            }
        };
    }
}
