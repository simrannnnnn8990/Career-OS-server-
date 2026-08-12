import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
} from "../services/application.service.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

export const createApplicationController = async (
  req,
  res,
  next
) => {
  try {
    if (!req.body.company?.trim()) {
  return next(
    new ApiError(400, "Company is required")
  );
}

if (!req.body.role?.trim()) {
  return next(
    new ApiError(400, "Role is required")
  );
}
    const application = await createApplication(
      req.user._id,
      req.body
    );

    return res.status(201).json(
      new ApiResponse(
        201,
        application,
        "Application added successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const getApplicationsController = async (
  req,
  res,
  next
) => {
  try {
//     const applications = await getApplications(
//       req.user._id
//     );

//     return res.status(200).json(
//   new ApiResponse(
//     200,
//     {
//       deleted: true,
//       id: req.params.id,
//     },
//     "Application deleted successfully"
//   )
// );

const applications = await getApplications(req.user._id);

return res.status(200).json(
  new ApiResponse(
    200,
    applications,
    "Applications fetched successfully"
  )
);
  } catch (error) {
    next(error);
  }
};

export const getApplicationController = async (
  req,
  res,
  next
) => {
  try {
    const application = await getApplicationById(
      req.user._id,
      req.params.id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        application,
        "Application fetched successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const updateApplicationController = async (
  req,
  res,
  next
) => {
  try {

    if (!req.params.id) {
  return res.status(400).json(
    new ApiResponse(
      400,
      null,
      "Application ID is required"
    )
  );
}
    const application = await updateApplication(
      req.user._id,
      req.params.id,
      req.body
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        application,
        "Application updated successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};

export const deleteApplicationController = async (
  req,
  res,
  next
) => {
  try {

    if (!req.params.id) {
  return res.status(400).json(
    new ApiResponse(
      400,
      null,
      "Application ID is required"
    )
  );
}
    await deleteApplication(
      req.user._id,
      req.params.id
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        null,
        "Application deleted successfully"
      )
    );
  } catch (error) {
    next(error);
  }
};