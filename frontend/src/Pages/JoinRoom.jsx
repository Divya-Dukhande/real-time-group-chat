import { useState } from "react";
import { useNavigate } from "react-router-dom";

function JoinRoom() {
    const [username, setUsername] = useState("");
    const [roomCode, setRoomCode] = useState("");

    const navigate = useNavigate();

    const joinRoom = () => {
        if (!username || !roomCode) {
            alert("Enter Username and Room Code");
            return;
        }

        navigate(`/chat/${roomCode}`, {
            state: { username },
        });
    };

    return (
        <div style={{ padding: "20px" }}>
            <h1>Join Chat Room</h1>

            <input
                type="text"
                placeholder="Enter Username"
                value={username}
                onChange={(e) =>
                    setUsername(e.target.value)
                }
            />

            <br /><br />

            <input
                type="text"
                placeholder="Room Code"
                value={roomCode}
                onChange={(e) =>
                    setRoomCode(e.target.value)
                }
            />

            <br /><br />

            <button onClick={joinRoom}>
                Join Room
            </button>
        </div>
    );
}

export default JoinRoom;