import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: [
            "info",
            "success",
            "warning",
            "error",
            "connection",
            "project",
            "REQUEST_RECEIVED",
            "REQUEST_ACCEPTED",
            "REQUEST_REJECTED",
            "JOIN_REQUEST"
        ],
        default: "info",
    },
    relatedId: {
        type: String, // Can be project ID, user ID, etc.
    },
    read: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);
