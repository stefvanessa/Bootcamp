import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import stringify from 'json-stringify-pretty-compact';
import { MonitorMsg } from '../config/messages';
import { Util } from './util';

export class Monitor {
  private queue: Queue;
  private connection = new IORedis({ maxRetriesPerRequest: null });
  private job?: () => Record<string, unknown>;

  /**
   * Creates a queue that can store jobs.
   * @param name Name of the Queue.
   * @remarks
   * Instantiating two queues with the same name is possible, but will result in both queues pushing jobs to the same actual queue.
   */
  constructor(name: string) {
    this.queue = new Queue(name, { connection: this.connection });
  }

  /**
   * Collects a 'statsJob' method that will be called every 'interval' miliseconds.
   * @param interval Number of miliseconds between job execution.
   * @param statsJob Method that will provide the statistics.
   */
  async collect(statsJob: () => Record<string, unknown>, interval: number): Promise<void> {
    this.job = statsJob;
    await this.queue.upsertJobScheduler('scheduler', { every: interval }, { name: 'every-job' });
  }

  //   collect(interval: number, job: () => number): Promise<Job<never, never, string>> {
  //     return this.queue.upsertJobScheduler(
  //       'scheduler',
  //       { every: interval },
  //       { name: 'every-job', data: { getJobData: job } }
  //     ) as Promise<Job<never, never, string>>;
  //   }

  /**
   *  Creates a worker that will execute the statistics job and write the results to a log file.
   *  Each call of this method will create another worker!
   *  @param filePath Path to the file the statistics should be saved to.
   */
  write(filePath: string = './monitor/stats.txt'): void {
    new Worker(
      this.queue.name,
      async () => {
        if (!this.job) {
          throw new Error(MonitorMsg.jobNotCollected);
        }
        await Util.appendToFile(filePath, stringify(this.job()));
      },
      { connection: this.connection }
    );
  }
}
