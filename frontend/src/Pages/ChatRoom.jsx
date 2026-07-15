import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import socket from "../socket";

function ChatRoom() {
    const { roomCode } = useParams();

    const location = useLocation();

    const username =
        location.state?.username || "Guest";

    const [message, setMessage] = useState("");

    const [messages, setMessages] = useState([]);

    const [typing, setTyping] = useState("");

    const [users, setUsers] = useState([]);

    useEffect(() => {
        socket.emit("joinRoom", {
            username,
            roomCode,
        });

        socket.on("chatHistory", (data) => {
            setMessages(data);
        });

        socket.on("receiveMessage", (data) => {
            setMessages((prev) => [...prev, data]);
        });

        socket.on("userTyping", (data) => {
            setTyping(data);
        });

        socket.on("roomUsers", (data) => {
            setUsers(data);
        });

        return () => {
            socket.off("chatHistory");
            socket.off("receiveMessage");
            socket.off("userTyping");
            socket.off("roomUsers");
        };
    }, []);

    const sendMessage = () => {
        if (!message.trim()) return;

        socket.emit("sendMessage", {
            roomCode,
            sender: username,
            message,
        });

        setMessage("");

        socket.emit("stopTyping", roomCode);
    };

    const handleTyping = (e) => {
        setMessage(e.target.value);

        socket.emit("typing", {
            roomCode,
            username,
        });

        setTimeout(() => {
            socket.emit("stopTyping", roomCode);
        }, 1000);
    };

    return (
        <div style={{ padding: "20px" }}>
            <h2>Room: {roomCode}</h2>

            <h3>Participants</h3>

            {users.map((user, index) => (
                <div key={index}>
                    {user.username}
                    {" "}
                    {user.online
                        ? "🟢 Online"
                        : "🔴 Offline"}
                </div>
            ))}

            <hr />

            <h3>Messages</h3>

            {messages.map((msg, index) => (
                <div key={index}>
                    <strong>{msg.sender}</strong>:
                    {" "}
                    {msg.message}
                </div>
            ))}

            <p>{typing}</p>

            <input
                type="text"
                placeholder="Type Message"
                value={message}
                onChange={handleTyping}
            />

            <button onClick={sendMessage}>
                Send
            </button>
        </div>
    );
}

export default ChatRoom;