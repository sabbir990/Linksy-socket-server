import { Socket } from "socket.io";
import jwt from "jsonwebtoken"

export const socketAuth = async (socket: Socket, next: (err?: Error) => void) => {
    try{
        const token = socket.handshake.auth.token;

        if(!token){
            return next(new Error("Auth Token is missing!"))
        }

        const secret = process.env.SOCKET_TOKEN_SECRET;

        if(!secret){
            return next(new Error("Secret token is missing!"))
        }

        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
            issuer: "linksy-api",
            audience: "linksy-socket-server"
        })

        if(typeof decoded === "string" || !decoded.sub){
            return next(new Error("Invalid Authentication token!"))
        }

        socket.data.userId = decoded.sub;

        next();
    }catch(error){
        next(new Error("Invalid or expired socket token!"))
    }
}