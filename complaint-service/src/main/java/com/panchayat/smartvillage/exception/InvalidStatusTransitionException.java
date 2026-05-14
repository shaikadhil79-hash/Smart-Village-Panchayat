package com.panchayat.smartvillage.exception;

public class InvalidStatusTransitionException extends RuntimeException {

    public InvalidStatusTransitionException(String message) {
        super(message);
    }

    public InvalidStatusTransitionException(String current, String target) {
        super("Invalid status transition from " + current + " to " + target);
    }
}