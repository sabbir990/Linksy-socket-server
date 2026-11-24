import { configDotenv } from "dotenv";
import { createServer } from "node:http";
import {Server} from "socket.io"
import { socketAuth } from "./middleware/socketAuth";
import getAllFriends from "./Utils/getAllFriends";
import { FriendType } from "./models/User";

configDotenv();

const httpServer = createServer();

const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"]
    }
})

io.use(socketAuth);

io.on("connection", async (socket) => {
    const userId = socket.data.userId;

    socket.join(`user: ${userId}`)

    const allFriendsIds = await getAllFriends(userId);

    if(!allFriendsIds){
        return console.log("No users found!");
    }

    allFriendsIds.forEach((friendUserId: string) => {
        io.to(`user: ${friendUserId}`).emit("user-online", {
            userId: userId,
            status: "online"
        })
    })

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