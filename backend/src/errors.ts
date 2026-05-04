export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(code: string, message: string, statusCode: number) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class InvalidAddressInputError extends AppError {
  constructor() {
    super(
      "INVALID_ADDRESS_INPUT",
      "The 'address' query parameter is required and cannot be empty.",
      400,
    );
  }
}

export class AddressNotFoundError extends AppError {
  constructor() {
    super(
      "ADDRESS_NOT_FOUND",
      "No geocoded address was found for the supplied address.",
      404,
    );
  }
}

export class BoundaryNotFoundError extends AppError {
  constructor() {
    super(
      "BOUNDARY_NOT_FOUND",
      "No administrative boundary data was found for the resolved coordinates.",
      404,
    );
  }
}

export class UpstreamServiceError extends AppError {
  constructor(message = "Failed to retrieve data from NSW Spatial Services.") {
    super("UPSTREAM_SERVICE_ERROR", message, 502);
  }
}

export class UpstreamTimeoutError extends AppError {
  constructor() {
    super("UPSTREAM_TIMEOUT", "NSW Spatial Services request timed out.", 504);
  }
}
