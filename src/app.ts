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
import cors from "cors";
import compression from "compression";
import { notFound, errorHandler } from "./middlewares/index.js";
import { env } from "./config/env.js";
import { authLimiter, globalLimiter } from "./middlewares/rateLimiters.js";
import { sanitizeInput } from "./middlewares/sanitize.js";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(helmet());
app.use(
  cors({
    // origin: ["http://localhost:3000", "https://myapp.com"],
    origin: true,
    credentials: true,
  }),
);

app.use("/network", globalLimiter);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use(sanitizeInput);
app.use(compression());
app.use(hpp());

app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.use("/network/authentication", authLimiter, authRouter);
app.use("/network/users", userRouter);
app.use("/network/posts", postRouter);
app.use("/network/comments", commentRouter);
app.use("/network/follows", followRouter);
app.use("/network/notifications", notificationRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
