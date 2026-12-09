package com.campus.reservation.exception;

/** Maps to HTTP 401: the credentials presented are not valid. */
public class UnauthorizedException extends RuntimeException {

    public UnauthorizedException(String message) {
        super(message);
    }
}
