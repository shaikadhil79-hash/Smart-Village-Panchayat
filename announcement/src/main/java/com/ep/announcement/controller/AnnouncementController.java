package com.ep.announcement.controller;

import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ep.announcement.dto.AnnouncementRequest;
import com.ep.announcement.entity.Announcement;
import com.ep.announcement.enums.AnnouncementAudience;
import com.ep.announcement.service.AnnouncementService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    @GetMapping
    public List<Announcement> getPublishedAnnouncements(
            @RequestParam(required = false) AnnouncementAudience audience) {
        return announcementService.getPublishedAnnouncements(audience);
    }

    @GetMapping("/manage")
    public List<Announcement> getAllAnnouncements() {
        return announcementService.getAllAnnouncements();
    }

    @PostMapping
    public Announcement createAnnouncement(@Valid @RequestBody AnnouncementRequest request) {
        return announcementService.createAnnouncement(request);
    }

    @PutMapping("/{id}")
    public Announcement updateAnnouncement(@PathVariable Long id, @Valid @RequestBody AnnouncementRequest request) {
        return announcementService.updateAnnouncement(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteAnnouncement(@PathVariable Long id, @RequestParam Long actorId) {
        announcementService.deleteAnnouncement(id, actorId);
        return "Announcement deleted successfully";
    }
}
