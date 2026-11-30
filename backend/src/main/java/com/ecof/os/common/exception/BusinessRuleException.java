package com.ecof.os.common.exception;

/**
 * Thrown when an invariant or ECOF business rule (e.g. Cap-Table != 100%, Maker==Checker) is violated.
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
