import mongoose from "mongoose";

//here is the model to create logged out users token schema or blacklisting of token
const blacklistTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 60 * 60 * 24 // 24 hours (auto delete)
    }
})

export const BlacklistToken = mongoose.model("BlacklistToken", blacklistTokenSchema)