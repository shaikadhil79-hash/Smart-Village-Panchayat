package com.ep.EPauth_server.serviceImp;

import org.springframework.stereotype.Service;

import com.ep.EPauth_server.entity.AuditLog;
import com.ep.EPauth_server.repo.AuditLogRepo;
import com.ep.EPauth_server.service.AuditLogService;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepo auditLogRepo;

    public AuditLogServiceImpl(AuditLogRepo auditLogRepo) {
        this.auditLogRepo = auditLogRepo;
    }

    @Override
    public void log(Long actorId,
                    String module,
                    String action,
                    String entityType,
                    Long entityId,
                    String oldValue,
                    String newValue,
                    String remarks) {
        AuditLog log = new AuditLog();
        log.setActorId(actorId);
        log.setModule(module);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setOldValue(oldValue);
        log.setNewValue(newValue);
        log.setRemarks(remarks);
        auditLogRepo.save(log);
    }
}
