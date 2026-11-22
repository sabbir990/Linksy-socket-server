import { configDotenv } from "dotenv";
import { createServer } from "node:http";
import {Server} from "socket.io"

configDotenv();

const httpServer = createServer();

const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    }
})

io.on("connection", (socket) => {
    console.log("User connected to the Socket server: ", socket.id);

    socket.emit("welcome", {
        message: "Welcome to Linksy Socket Server!"
    })

    socket.on("disconnect", (reason) => {
        console.log("User diconnected with the Socket server! Reason: ", socket.id, reason)
    })
})

const PORT = process.env.PORT || 4000;

httpServer.listen(PORT, () => {
    console.log("Linksy Socket server is connected with port ", PORT)
})