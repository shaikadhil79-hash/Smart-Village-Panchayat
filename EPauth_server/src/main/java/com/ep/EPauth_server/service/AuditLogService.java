package com.ep.EPauth_server.service;

public interface AuditLogService {

    void log(Long actorId,
             String module,
             String action,
             String entityType,
             Long entityId,
             String oldValue,
             String newValue,
             String remarks);
}
