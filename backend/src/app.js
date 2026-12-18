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
import { corsOptions } from "./config/cors.js"

const app = express()

// Required behind Render's reverse proxy for secure cross-site cookies
app.set("trust proxy", 1)

// Apply CORS and preflight handling before all routes
app.use(cors(corsOptions))
app.options(/.*/, cors(corsOptions))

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
