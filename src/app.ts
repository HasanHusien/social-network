import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import userRouter from "./modules/users/user.routes.js";
import postRouter from "./modules/posts/post.route.js";
import commentRouter from "./modules/comments/comment.route.js";
import followRouter from "./modules/follows/follow.route.js";
import notificationRouter from "./modules/notifications/notification.route.js";
import authRouter from "./modules/authentication/auth.routes.js";
import helmet from "helmet";
import hpp from "hpp";
import xss from "xss-clean";
import cors from "cors";
import compression from "compression";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import { notFound, errorHandler } from "./middlewares/index.js";

const app = express();

app.use(compression);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use(helmet());
app.use(hpp());
app.use(xss());

app.use(mongoSanitize());
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 60 minutes
  max: 120, // 120 try
  message: "Too many requests from this IP, Please try again in an hour!",
});

app.use("/network", limiter);
app.use("/network/authentication", authRouter);
app.use("/network/users", userRouter);
app.use("/network/posts", postRouter);
app.use("/network/comments", commentRouter);
app.use("/network/follows", followRouter);
app.use("/network/notifications", notificationRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
