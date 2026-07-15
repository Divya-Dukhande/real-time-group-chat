const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
    {
        roomCode: {
            type: String,
            unique: true,
            required: true
        },

        users: [
            {
                username: String,
                socketId: String,
                online: {
                    type: Boolean,
                    default: true
                }
            }
        ]
    },
    {
        timestamps: true
    });

module.exports = mongoose.model("Room", roomSchema);