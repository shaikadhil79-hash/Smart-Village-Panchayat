package com.panchayat.smartvillage.serviceImp;

import java.io.IOException; // ✅ CORRECT
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileStorageService {

    private final String uploadDir = "uploads/";

    public String uploadFile(MultipartFile file) throws IOException {

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files allowed");
        }

        if (file.getSize() > 2 * 1024 * 1024) {
            throw new RuntimeException("File size exceeds 2MB");
        }

        String fileName = System.currentTimeMillis() + "_" + file.getOriginalFilename();

        Path path = Paths.get(uploadDir + fileName);
        Files.createDirectories(path.getParent());
        Files.write(path, file.getBytes());

        return "http://localhost:8080/uploads/" + fileName; // ⚠️ fix port also
    }
}