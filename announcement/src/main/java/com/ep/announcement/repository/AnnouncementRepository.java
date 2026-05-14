package com.ep.announcement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ep.announcement.entity.Announcement;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {

    List<Announcement> findByActiveTrueOrderByPublishedDateDescCreatedAtDesc();

    List<Announcement> findAllByOrderByPublishedDateDescCreatedAtDesc();
}
