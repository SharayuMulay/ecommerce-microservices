package com.shopflow.common.exception;
import org.springframework.http.HttpStatus;

public class ShopFlowException extends RuntimeException {
    private final HttpStatus status;
    private final String errorCode;

    public ShopFlowException(String message, HttpStatus status, String errorCode) {
        super(message);
        this.status = status;
        this.errorCode = errorCode;
    }
    public HttpStatus getStatus() { return status; }
    public String getErrorCode() { return errorCode; }

    public static ShopFlowException notFound(String resource) {
        return new ShopFlowException(resource + " not found", HttpStatus.NOT_FOUND, "NOT_FOUND");
    }
    public static ShopFlowException badRequest(String message) {
        return new ShopFlowException(message, HttpStatus.BAD_REQUEST, "BAD_REQUEST");
    }
    public static ShopFlowException conflict(String message) {
        return new ShopFlowException(message, HttpStatus.CONFLICT, "CONFLICT");
    }
    public static ShopFlowException unauthorized(String message) {
        return new ShopFlowException(message, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }
}
