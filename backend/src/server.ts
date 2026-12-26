import "dotenv/config";
import { app } from "./app";
import { connectToDb } from "./config/db";
import http from "http";
import { initializeWebSocket } from "./websockets/websocket.server";

const PORT = Number(process.env.PORT) || 3000;

connectToDb()
    .then(() => {
        const server = http.createServer(app);

        initializeWebSocket(server);

        server.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Application startup failed:", error);
        process.exit(1);
    });