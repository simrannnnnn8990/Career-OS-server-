import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import jwt from "jsonwebtoken";

export const registerUser = async (userData) => {
  const {
  name,
  email,
  phone,
  password,
} = userData;

const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
  email: normalizedEmail,
});

  if (existingUser) {
    throw new ApiError(400, "Email already registered");
  }

  const createdUser = await User.create({
  name,
  email: normalizedEmail,
  phone,
  password,
});

const user = await User.findById(
  createdUser._id
).select("-password");

return user;

};

export const loginUser = async ({ email, password }) => {
  // const user = await User.findOne({ email }).select("+password");
  const normalizedEmail =
  email.trim().toLowerCase();

const user = await User.findOne({
  email: normalizedEmail,
}).select("+password");

  if (!user) {
    throw new ApiError(400, "Invalid email or password");
  }

  const isMatch = await user.comparePassword(password);

  if (!isMatch) {
    throw new ApiError(400, "Invalid email or password");
  }

  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    {
      expiresIn:
process.env.JWT_EXPIRES_IN || "7d",
    }
  );

  user.password = undefined;

  return {
    user,
    token,
  };
};

export const updateProfile = async (userId, profileData) => {
  // const { name, email, phone, location } = profileData;
  const {
  name,
  email,
  phone,
  location,
} = profileData;

const normalizedEmail =
email.trim().toLowerCase();

  const existingUser = await User.findOne({
   email: normalizedEmail, 
    _id: { $ne: userId },
  });

  if (existingUser) {
    throw new ApiError(400, "Email already in use");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    {
      name,
      email,
      phone,
      location,
    },
    // {
    //   new: true,
    //   runValidators: true,
    // }
    {
  returnDocument: "after",
  runValidators: true,
}
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user;
};

export const changePassword = async (
  userId,
  { currentPassword, newPassword }
) => {
  const user = await User.findById(userId).select("+password");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    throw new ApiError(400, "Current password is incorrect");
  }

  user.password = newPassword;

  await user.save();

  return true;
};

export const updatePreferences = async (
  userId,
  preferencesData
) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      preferences: {
        emailNotifications:
          preferencesData.emailNotifications,
        darkMode: preferencesData.darkMode,
        weeklyReport: preferencesData.weeklyReport,
      },
    },
    // {
    //   new: true,
    //   runValidators: true,
    // }

    {
  returnDocument: "after",
  runValidators: true,
}
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return user.preferences;
};