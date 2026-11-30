package com.ecof.os.common.exception;

/**
 * Thrown when a requested entity ID or code does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
