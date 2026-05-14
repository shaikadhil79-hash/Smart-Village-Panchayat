package com.ep.EPauth_server.entity;

public enum Role {
    SUPER_ADMIN(100),
    ADMIN(90),
    PANCHAYAT_ADMIN(85),
    MANAGER(80),
    VERIFIER(70),
    COLLECTOR(60),
    SERVICE(50),
    WORKER(40),
    STAFF(40),
    VOLUNTEER(20),
    USER(10),
    CITIZEN(10);

    private final int rank;

    Role(int rank) {
        this.rank = rank;
    }

    public int getRank() {
        return rank;
    }

    public boolean canCreate(Role targetRole) {
        return this.rank > targetRole.rank;
    }
}


