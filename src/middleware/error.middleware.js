const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal Server Error";

  // MongoDB Duplicate Key Error
  if (error.code === 11000) {
    statusCode = 400;

    const field = Object.keys(error.keyValue)[0];

    message = `${field} already exists`;
  }

  // Mongoose Validation Error
  if (error.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid Mongo ObjectId
  if (error.name === "CastError") {
    statusCode = 400;

    message = "Invalid resource id";
  }

  // JWT Errors
  if (error.name === "JsonWebTokenError") {
    statusCode = 401;

    message = "Invalid token";
  }

  if (error.name === "TokenExpiredError") {
    statusCode = 401;

    message = "Token expired";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: error.stack,
    }),
  });
};

export default errorHandler;

