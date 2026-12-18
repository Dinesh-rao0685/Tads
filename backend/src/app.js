import express from "express"
import morgan from "morgan"
import userRouter from "./routes/user.routes.js"
import companyRouter from "./routes/company.routes.js"
import campaignRouter from "./routes/campaign.routes.js"
import assignmentRouter from "./routes/assignment.routes.js"
import uploadRouter from "./routes/fileUpload.routes.js"
import { subscribeNewsletter } from "./controller/subscriber.controller.js"
import cookieParser from "cookie-parser"
import cors from "cors"

const app = express()

const allowedOrigins = new Set([
  "https://transitads-frontend.onrender.com",
  process.env.FRONTEND_URL,
].filter(Boolean))

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      allowedOrigins.has(origin)
    ) {
      return callback(null, true)
    }
    return callback(null, false)
  },
  credentials: true
}))

app.use(express.json())
app.use(morgan("dev"))
app.use(cookieParser())

app.use((req, res, next) => {
  console.log("REQ:", req.method, req.url)
  next()
})

// CONFIGURE ROUTES (Removed trailing slashes)
app.use("/auth/driver", userRouter)
app.use("/auth/company", companyRouter)
app.use("/auth/campaign", campaignRouter) // Changed from "/auth/campaign/"
app.use("/auth/assignment", assignmentRouter)
app.use("/auth/fileUpload", uploadRouter)
app.post("/api/subscribe", subscribeNewsletter)

export default app // Fixed typo here (ap -> app)
