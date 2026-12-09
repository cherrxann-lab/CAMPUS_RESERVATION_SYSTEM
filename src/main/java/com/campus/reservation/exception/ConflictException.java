package com.campus.reservation.exception;

/** Maps to HTTP 409: the request collides with existing data. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
