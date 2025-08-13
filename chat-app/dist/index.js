// backend/server.ts
import WebSocket, { WebSocketServer } from "ws";
const wss = new WebSocketServer({ port: 8080 });
let allSocket = [];
wss.on("connection", (socket) => {
    socket.on("message", (message) => {
        try {
            const parsedMessage = JSON.parse(message.toString());
            if (parsedMessage.type === "join") {
                console.log("Joined the room:", parsedMessage.payload.roomId);
                allSocket.push({
                    socket,
                    room: parsedMessage.payload.roomId,
                });
            }
            if (parsedMessage.type === "chat") {
                console.log("User sent message:", parsedMessage.payload.message);
                const currentRoom = allSocket.find((x) => x.socket === socket)?.room ?? "";
                for (let i = 0; i < allSocket.length; i++) {
                    const user = allSocket[i];
                    if (user && user.room === currentRoom) {
                        user.socket.send(parsedMessage.payload.message);
                    }
                }
            }
        }
        catch (err) {
            console.error("Invalid message format", err);
            socket.send("Error: Invalid message format");
        }
    });
    socket.on("close", () => {
        allSocket = allSocket.filter((x) => x.socket !== socket);
        console.log("🔌 A client disconnected");
    });
});
//# sourceMappingURL=index.js.map