/**
 * API Response Utility
 * Provides consistent response structure
 */
export class ApiResponse {
  static success(res, data, statusCode = 200, message = 'Success') {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  static error(res, message, errorCode = 'ERROR', statusCode = 500, details = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      code: errorCode,
      ...(details && { details })
    });
  }
}
