package com.ep.announcement.service;

import java.util.List;

import com.ep.announcement.dto.AnnouncementRequest;
import com.ep.announcement.entity.Announcement;
import com.ep.announcement.enums.AnnouncementAudience;

public interface AnnouncementService {

    List<Announcement> getPublishedAnnouncements(AnnouncementAudience audience);

    List<Announcement> getAllAnnouncements();

    Announcement createAnnouncement(AnnouncementRequest request);

    Announcement updateAnnouncement(Long id, AnnouncementRequest request);

    void deleteAnnouncement(Long id, Long actorId);
}
