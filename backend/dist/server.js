"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = require("./app");
const db_1 = require("./config/db");
const http_1 = __importDefault(require("http"));
const websocket_server_1 = require("./websockets/websocket.server");
const PORT = Number(process.env.PORT) || 3000;
(0, db_1.connectToDb)()
    .then(() => {
    const server = http_1.default.createServer(app_1.app);
    (0, websocket_server_1.initializeWebSocket)(server);
    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
})
    .catch((error) => {
    console.error("Application startup failed:", error);
    process.exit(1);
});
