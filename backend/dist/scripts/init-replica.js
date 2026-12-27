"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const MONGO_ADMIN_URI = "mongodb://127.0.0.1:27017/admin?directConnection=true";
const initializeReplicaSet = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    try {
        console.log("Connecting to MongoDB...");
        yield mongoose_1.default.connect(MONGO_ADMIN_URI, {
            serverSelectionTimeoutMS: 5000,
        });
        console.log("Connected to MongoDB successfully.");
        const admin = mongoose_1.default.connection.db.admin();
        // Step 1: Check whether the replica set is already initialized.
        try {
            const status = yield admin.command({
                replSetGetStatus: 1,
            });
            console.log("Replica set is already initialized.");
            console.log("Replica set name:", status.set);
            console.log("Current primary:", (_c = (_b = (_a = status.members) === null || _a === void 0 ? void 0 : _a.find((member) => member.stateStr === "PRIMARY")) === null || _b === void 0 ? void 0 : _b.name) !== null && _c !== void 0 ? _c : "No primary elected yet");
            return;
        }
        catch (error) {
            // MongoDB error code 94 means the replica set is not initialized.
            if (error.code !== 94) {
                throw error;
            }
        }
        // Step 2: Initialize the replica set.
        console.log("Replica set is not initialized. Initializing...");
        const result = yield admin.command({
            replSetInitiate: {
                _id: "rs0",
                members: [
                    {
                        _id: 0,
                        host: "127.0.0.1:27017",
                    },
                ],
            },
        });
        console.log("Replica set initialization command successful.");
        console.log(result);
        console.log("Wait a few seconds for the primary election.");
    }
    catch (error) {
        console.error("Replica set initialization failed:", error);
        process.exitCode = 1;
    }
    finally {
        yield mongoose_1.default.disconnect();
        console.log("MongoDB connection closed.");
    }
});
initializeReplicaSet();
