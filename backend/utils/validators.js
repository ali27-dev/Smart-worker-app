const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;
const NAME_RE = /^[a-zA-Z\s'\-.]{2,120}$/;

export const validateEmail = (email = "") => {
  email = email.trim().toLowerCase();
  if (!email) return "Email is required.";
  if (email.length > 180) return "Email must be under 180 characters.";
  if (!EMAIL_RE.test(email)) return "Please enter a valid email address.";
  return null;
};

export const validatePassword = (password = "") => {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be under 128 characters.";
  if (!/[A-Z]/.test(password))
    return "Password must contain at least one uppercase letter.";
  if (!/[0-9]/.test(password))
    return "Password must contain at least one number.";
  return null;
};

export const validateName = (name = "") => {
  name = name.trim();
  if (!name) return "Full name is required.";
  if (name.length < 2) return "Name must be at least 2 characters.";
  if (name.length > 120) return "Name must be under 120 characters.";
  if (!NAME_RE.test(name)) return "Name contains invalid characters.";
  return null;
};

export const validateRole = (role) => {
  if (!["worker", "employer"].includes(role))
    return "Role must be 'worker' or 'employer'.";
  return null;
};

export const validatePhone = (phone = "") => {
  if (!phone) return null; // optional
  if (!PHONE_RE.test(phone.trim())) return "Please enter a valid phone number.";
  return null;
};
