import { Readable } from "stream";

import cloudinary from "../config/cloudinary.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "careeros/profile-images",
        resource_type: "image",
        transformation: [
          {
            width: 500,
            height: 500,
            crop: "fill",
            gravity: "face",
          },
        ],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
};

export const uploadProfileImage = async (
  userId,
  file
) => {
  if (!file) {
    throw new ApiError(400, "Profile image is required");
  }

  const result = await uploadBufferToCloudinary(
    file.buffer
  );

  const user = await User.findByIdAndUpdate(
    userId,
    {
      profileImage: result.secure_url,
      profileImagePublicId: result.public_id,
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