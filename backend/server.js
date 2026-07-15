const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const Room = require("./models/Room");
const Message = require("./models/Message");

const app = express();

app.use(cors());
app.use(express.json());

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log(err));

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

let onlineUsers = {};

io.on("connection", (socket) => {
    console.log("User Connected");

    socket.on("joinRoom", async ({ username, roomCode }) => {
        try {
            socket.join(roomCode);

            onlineUsers[socket.id] = {
                username,
                roomCode,
            };

            let room = await Room.findOne({ roomCode });

            if (!room) {
                room = await Room.create({
                    roomCode,
                    users: [],
                });
            }

            room.users.push({
                username,
                socketId: socket.id,
                online: true,
            });

            await room.save();

            const messages = await Message.find({ roomCode })
                .sort({ createdAt: -1 })
                .limit(50);

            socket.emit("chatHistory", messages.reverse());

            io.to(roomCode).emit("roomUsers", room.users);
        } catch (error) {
            console.log(error);
        }
    });

    socket.on("sendMessage", async (data) => {
        try {
            const newMessage = await Message.create({
                roomCode: data.roomCode,
                sender: data.sender,
                message: data.message,
            });

            io.to(data.roomCode).emit(
                "receiveMessage",
                newMessage
            );
        } catch (error) {
            console.log(error);
        }
    });

    socket.on("typing", ({ roomCode, username }) => {
        socket.to(roomCode).emit(
            "userTyping",
            `${username} is typing...`
        );
    });

    socket.on("stopTyping", (roomCode) => {
        socket.to(roomCode).emit("userTyping", "");
    });

    socket.on("disconnect", async () => {
        try {
            const user = onlineUsers[socket.id];

            if (user) {
                const room = await Room.findOne({
                    roomCode: user.roomCode,
                });

                if (room) {
                    room.users = room.users.map((u) => {
                        if (u.socketId === socket.id) {
                            u.online = false;
                        }
                        return u;
                    });

                    await room.save();

                    io.to(user.roomCode).emit(
                        "roomUsers",
                        room.users
                    );
                }

                delete onlineUsers[socket.id];
            }

            console.log("User Disconnected");
        } catch (error) {
            console.log(error);
        }
    });
});


app.get("/", (req, res) => {
    res.send("Chat Server Running...");
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
});