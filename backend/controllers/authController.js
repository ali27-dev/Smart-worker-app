import bcrypt from "bcryptjs";
import User from "../models/User.js";
import WorkerProfile from "../models/WorkerProfile.js";
import EmployerProfile from "../models/EmployerProfile.js";
import { signToken, redirectForRole } from "../middleware/auth.js";
import {
  validateEmail,
  validatePassword,
  validateName,
  validateRole,
  validatePhone,
} from "../utils/validators.js";

export const register = async (req, res) => {
  const {
    fullName = "",
    email = "",
    password = "",
    role = "",
    phone = "",
    companyName = "",
  } = req.body;

  const cleanName = fullName.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanRole = role.trim().toLowerCase();
  const cleanCompany = companyName.trim();

  const errors = [
    validateName(cleanName),
    validateEmail(cleanEmail),
    validatePassword(password),
    validateRole(cleanRole),
    validatePhone(phone),
  ].filter(Boolean);

  if (cleanRole === "employer" && !cleanCompany) {
    errors.push("Company name is required for employer accounts.");
  }

  if (errors.length) {
    return res
      .status(422)
      .json({ success: false, errors, hint: "Fix the above and resubmit." });
  }

  const existing = await User.findOne({ email: cleanEmail });
  if (existing) {
    return res.status(409).json({
      success: false,
      errors: ["An account with this email already exists."],
      hint: "Try logging in instead.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    fullName: cleanName,
    email: cleanEmail,
    passwordHash,
    role: cleanRole,
    phone: phone || null,
  });

  let profileSummary;
  if (cleanRole === "worker") {
    const profile = await WorkerProfile.create({
      user: user._id,
      county: req.body.county || "",
      skills: req.body.skills || [],
      preferredJobType: req.body.preferredJobType || "any",
    });
    profileSummary = {
      type: "worker",
      county: profile.county,
      skills: profile.skills,
    };
  } else {
    const profile = await EmployerProfile.create({
      user: user._id,
      companyName: cleanCompany,
      industry: req.body.industry || "",
      county: req.body.county || "",
      websiteUrl: req.body.websiteUrl || "",
    });
    profileSummary = {
      type: "employer",
      companyName: profile.companyName,
      industry: profile.industry,
    };
  }

  const token = signToken(user._id, false);

  return res.status(201).json({
    success: true,
    message: `Welcome to Smart Worker, ${cleanName}! 🎉`,
    user: user.toSafeObject(),
    profile: profileSummary,
    token,
    redirectTo: redirectForRole(cleanRole),
  });
};

export const login = async (req, res) => {
  const { email = "", password = "", remember = false } = req.body;
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail || !password) {
    return res
      .status(400)
      .json({ success: false, error: "Email and password are required." });
  }

  const user = await User.findOne({ email: cleanEmail });

  // Constant-time-ish path: always hash-compare, even on missing user
  const dummyHash =
    "$2a$12$CwTycUXWue0Thq9StjUM0uJ8Q8V6mYvKZ5b9L3ZQpJFhqXqZqZqZq";
  const passwordOk = await bcrypt.compare(
    password,
    user ? user.passwordHash : dummyHash
  );

  if (!user || !passwordOk) {
    return res.status(401).json({
      success: false,
      error: "Incorrect email or password.",
      hint: "Check your credentials and try again.",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      error: "Your account has been deactivated. Contact support.",
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const profile =
    user.role === "worker"
      ? await WorkerProfile.findOne({ user: user._id })
      : await EmployerProfile.findOne({ user: user._id });

  const token = signToken(user._id, Boolean(remember));

  return res.json({
    success: true,
    message: `Welcome back, ${user.fullName}!`,
    user: user.toSafeObject(),
    profile,
    token,
    redirectTo: redirectForRole(user.role),
  });
};

// JWT is stateless — "logout" is a client-side token discard.
// This endpoint exists for API symmetry / future blacklist support.
export const logout = async (req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully.",
    redirectTo: "/login",
  });
};

export const me = async (req, res) => {
  const profile =
    req.role === "worker"
      ? await WorkerProfile.findOne({ user: req.userId })
      : await EmployerProfile.findOne({ user: req.userId });

  res.json({ success: true, user: { ...req.user.toSafeObject(), profile } });
};
