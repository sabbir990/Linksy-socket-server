import { configDotenv } from "dotenv";
import { createServer } from "node:http";
import { Server } from "socket.io"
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

const onlineUsers = new Set<string>();

const isUserOnline = (friendId: string): boolean => {
    return onlineUsers.has(friendId);
}

const getAllOnlineUsers = (friendIds: string[]) => {
    return friendIds.filter(friendId => isUserOnline(friendId));
}

io.on("connection", async (socket) => {
    const userId = socket.data.userId;

    onlineUsers.add(userId);
    socket.join(`user: ${userId}`);

    socket.on("disconnect", async (reason) => {
        onlineUsers.delete(userId);

        const allFriends = await getAllFriends(userId);
        allFriends?.forEach((friendId: string) => {
            io.to(`user: ${friendId}`).emit("user-offline", {
                userId: socket.data.userId,
                status: "offline" as const,
                disconnection_reason: reason,
            });
        });
    });

    const allFriendsIds = await getAllFriends(userId);

    if (!allFriendsIds) {
        console.log("No users found!");
        return;
    }

    const currentlyOnlineFriends = getAllOnlineUsers(allFriendsIds);

    socket.emit("friends:online-snapshot", {
        allCurrentOnlineFriends: currentlyOnlineFriends,
    });

    allFriendsIds.forEach((friendUserId: string) => {
        io.to(`user: ${friendUserId}`).emit("user-online", {
            userId: userId,
            status: "online",
        });
    });

    console.log("User connected to the Socket server: ", socket.id);

    socket.emit("welcome", {
        message: "Welcome to Linksy Socket Server!",
    });
});

const PORT = process.env.PORT || 4000;

httpServer.listen(PORT, () => {
    console.log("Linksy Socket server is connected with port ", PORT)
})