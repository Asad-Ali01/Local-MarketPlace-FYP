"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const otp_controller_1 = require("../controllers/otp.controller");
const router = (0, express_1.Router)();
router.route('/otp-send/:email').post(otp_controller_1.otpSend);
router.route('/otp-verify').post(otp_controller_1.otpVerify);
router.route('/reset-password').post(otp_controller_1.resetPassword);
exports.default = router;
