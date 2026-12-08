import multer from "multer";
import sharp from "sharp";
import { User } from "../index.js";
import { deleteOne, getAll, getOne, updateOne } from "../../factories/crud.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { catchAsync, filterObj, AppError } from "../../utils/index.js";
import type { RequestHandler } from "express";

const getAllUsers = getAll(User);
const getUser = getOne(User);
const updateUser = updateOne(User);
const deleteUser = deleteOne(User);
const multerFilter = (_req: any, file: any, cb: any) => {
  if (file.mimetype.startWith("image")) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        "Not an image!, Please upload an only images",
        HTTP_STATUS.BAD_REQUEST,
      ),
      false,
    );
  }
};

// @route PATCH /network/users/updateMe
const uploadUserPhoto = multer({
  storage: multer.memoryStorage(),
  fileFilter: multerFilter,
}).single("photo");

// @route PATCH /network/users/updateMe
const resizeUserPhoto = catchAsync(async (req, _res, next) => {
  if (!req.file) return next();

  req.file.filename = `user-${req.user._id}-${Date.now()}.jpeg`;

  await sharp(req.file.filename)
    .resize(500, 500)
    .toFormat("jpeg")
    .jpeg({ quality: 90 })
    .toFile(`/public/img/users/${req.file.filename}`);

  next();
});

// @route PATCH /network/users/updateMe
const updateMe = catchAsync(async (req, res, next) => {
  if (req.body.password) {
    return next(
      new AppError(
        "This route is not for password updates, Please use /updatePassword",
        HTTP_STATUS.BAD_REQUEST,
      ),
    );
  }

  const filteredBody: any = filterObj(req.body, "name", "email");
  if (req.file) filteredBody.photo = req.file.filename;

  const updatedUser = await User.findByIdAndUpdate(req.user.id, filteredBody, {
    new: true,
    runValidators: true,
  });

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      user: updatedUser,
    },
  });
});

const deleteMe = catchAsync(async (req, res, _next) => {
  await User.findByIdAndUpdate(req.user.id, { active: false });

  res.status(HTTP_STATUS.NO_CONTENT).json({
    status: "success",
    data: null,
  });
});

const createUser = (_req: any, res: any) => {
  res.status(HTTP_STATUS.SERVER_ERROR).json({
    status: "error",
    message:
      "This route is not defined, Please use authentication/register instead",
  });
};

const getMe: RequestHandler = (req, _res, next) => {
  req.params.id = req.user.id;
  next();
};

export {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
  uploadUserPhoto,
  resizeUserPhoto,
  getMe,
  updateMe,
  deleteMe,
  createUser,
};
