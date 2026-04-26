"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Monitor = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const json_stringify_pretty_compact_1 = __importDefault(require("json-stringify-pretty-compact"));
const bullmq_1 = require("bullmq");
const fs_1 = require("fs");
const promises_1 = require("stream/promises");
class Monitor {
    queue;
    queueName;
    connection = new ioredis_1.default({ maxRetriesPerRequest: null });
    statsJob;
    constructor(monitName) {
        this.queue = new bullmq_1.Queue(monitName, { connection: this.connection });
        this.queueName = monitName;
    }
    async collect(interval, fn, statsArray) {
        this.statsJob = await this.queue.upsertJobScheduler('statistics-scheduler', { every: interval }, { data: { fn: fn, statsArray: statsArray } });
    }
    write(pathName) {
        const worker = new bullmq_1.Worker(this.queueName, async () => {
            // console.log(this.statsJob.data.fn(...this.statsJob.data.statsArray))
            // await this.appendToFile(pathName, stringify(this.statsJob.data.fn(...this.statsJob.data.statsArray)))
            const dataObj = this.statsJob.data.fn(...this.statsJob.data.statsArray);
            const deserializedDataObject = {
                ...dataObj,
                storageInventory: Object.fromEntries(dataObj.storageInventory)
            };
            await this.appendToFile(pathName, (0, json_stringify_pretty_compact_1.default)(deserializedDataObject));
        }, { connection: this.connection });
    }
    appendToFile(filePath, message) {
        const file = (0, fs_1.createWriteStream)(filePath, { flags: 'w' });
        file.write(`${message}\n`);
        file.end();
        return (0, promises_1.finished)(file);
    }
}
exports.Monitor = Monitor;
