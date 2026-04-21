import jwt from "jsonwebtoken";

/**
 * Generate a signed JWT for a user/doctor.
 * @param {string} id     - MongoDB ObjectId
 * @param {string} role   - "patient" | "doctor" | "admin"
 * @returns {string}      - Signed JWT string
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

export default generateToken;
