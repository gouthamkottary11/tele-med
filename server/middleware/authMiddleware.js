import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Doctor from "../models/Doctor.js";

/**
 * Protect routes — verifies Bearer JWT and attaches the authenticated
 * user/doctor to req.user.
 */
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Not authorized — no token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the appropriate document based on the role stored in the token.
    // Admin accounts live in the User collection; doctors live in Doctor.
    let user;
    if (decoded.role === "doctor") {
      user = await Doctor.findById(decoded.id).select("-password");
    } else {
      user = await User.findById(decoded.id).select("-password");
    }

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User belonging to this token no longer exists" });
    }

    if (!user.isActive) {
      return res
        .status(403)
        .json({ success: false, message: "Your account has been deactivated" });
    }

    req.user = user;
    next();
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Token has expired — please log in again"
        : "Not authorized — invalid token";

    return res.status(401).json({ success: false, message });
  }
};

/**
 * Restrict route access to specific roles.
 * Usage: authorizeRoles("admin", "doctor")
 */
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`,
      });
    }
    next();
  };
};
