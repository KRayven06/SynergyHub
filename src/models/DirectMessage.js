import mongoose from "mongoose";

const DirectMessageSchema = new mongoose.Schema({
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: true
    },
    isRead: {
        type: Boolean,
        default: false
    },
}, { timestamps: true });

// ✅ Indexes for fast DM retrieval
DirectMessageSchema.index({ sender: 1, recipient: 1, createdAt: -1 }); // Conversation history
DirectMessageSchema.index({ recipient: 1, isRead: 1 }); // Unread count queries

export default mongoose.models.DirectMessage || mongoose.model("DirectMessage", DirectMessageSchema);
