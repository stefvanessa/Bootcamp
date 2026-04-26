"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractArguments = extractArguments;
const minimist_1 = __importDefault(require("minimist"));
function extractArguments() {
    return (0, minimist_1.default)(process.argv.slice(2));
}
