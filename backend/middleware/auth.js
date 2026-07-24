import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authentication required. Provide: Authorization: Bearer <token>",
    });
  }

  const token = authHeader.split(" ")[1].trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: "Session expired or invalid. Please log in again.",
      });
    }

    req.user = user;
    req.userId = user._id.toString();
    req.role = user.role;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: "Session expired or invalid. Please log in again.",
    });
  }
};

// Equivalent of route_required(*roles) decorator
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. This page is for ${roles.join(" or ")}s only.`,
      });
    }
    next();
  };

export const redirectForRole = (role) => {
  const map = {
    worker: "/dashboard/worker",
    employer: "/dashboard/employer",
    admin: "/dashboard/admin",
  };
  return map[role] || "/";
};

export const signToken = (userId, remember = false) => {
  const expiresIn = remember
    ? process.env.JWT_REMEMBER_EXPIRES_IN
    : process.env.JWT_EXPIRES_IN;
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn });
};
