
import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import userRoutes from "./routes/user.routes.js";
import workingHourRoutes from "./routes/working-hour.routes.js";
import timeOffRoutes from "./routes/time-off.routes.js";
import appointmentRoutes from "./routes/appointment.routes.js";
import salonSettingRoutes from "./routes/salon-setting.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Elegance Hair Studio API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/users", userRoutes);
app.use("/api/working-hours", workingHourRoutes);
app.use("/api/time-offs", timeOffRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/salon-settings", salonSettingRoutes);
app.use("/api/admin", adminRoutes);

export default app;
