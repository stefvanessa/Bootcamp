import IORedis from 'ioredis';
import stringify from "json-stringify-pretty-compact";
import { Job, Queue, Worker } from "bullmq";
import { createWriteStream } from 'fs';
import { finished } from 'stream/promises';

export class Monitor{
    private queue: Queue
    private queueName: string;
    private connection = new IORedis({ maxRetriesPerRequest: null });
    private statsJob!: Job<any, any, string>;

    constructor(monitName: string){
        this.queue = new Queue(monitName, {connection: this.connection})
        this.queueName = monitName
    }

    async collect(interval: number, fn: (...arg: string[]) => {}, statsArray: string[]){
        this.statsJob = await this.queue.upsertJobScheduler('statistics-scheduler', { every: interval }, {data: {fn: fn, statsArray: statsArray}})
    }

    write(pathName: string){
        const worker = new Worker(
            this.queueName,
            async () => {
                // console.log(this.statsJob.data.fn(...this.statsJob.data.statsArray))
                // await this.appendToFile(pathName, stringify(this.statsJob.data.fn(...this.statsJob.data.statsArray)))
                const dataObj = this.statsJob.data.fn(...this.statsJob.data.statsArray);
                const deserializedDataObject = {
                    ...dataObj,
                    storageInventory: Object.fromEntries(dataObj.storageInventory)
                }
                await this.appendToFile(pathName, stringify(deserializedDataObject));
            },
            { connection: this.connection },
        )
    }

    private appendToFile(filePath: string, message: string): Promise<void> {
        const file = createWriteStream(filePath, { flags: 'w' });
        file.write(`${message}\n`);
        file.end();
        return finished(file);
  }

}