import path from "path";
import { Register } from "./register";
import IORedis from 'ioredis';
import { Job, Queue, Worker } from "bullmq";
import { MonitorableStatistics } from "../types";
import { BANK_STATE, consoleLogRed, ERR_STATISTICS_JOB_NOT_INITIALIZED } from "../const";
import { MonitorableClass } from "../enums";
import { MONITOR_JOB_DELAY, MONITOR_JOB_NAME, MONITOR_SCHEDULER_NAME } from "../scripts";
import { getMaxStringLength, isEnumMember, padString } from "../helpers";

const fs = require('fs');
var Table = require('easy-table')

/**
 * Singleton class used for monitoring statistics.
 */
export class BankMonitor {
    /**
    * Singleton Monitor instance.
    */
    static instance: BankMonitor;

    /**
     * Register instance from  which to get the aggregated statistics methods.
     */
    private register: Register;

    /**
     * Path of the monitoring output file.
     */
    private monitorFilePath: string;

    /**
     * DB connection.
     */
    private connection: IORedis;

    /**
     * Queue of jobs waiting to be processed.
     */
    private queue: Queue;

    /**
     * Name of the queue of jobs waiting to be processed.
     */
    private queueName: string;

    /**
     * Job to process the aggregated statistics. Initially null.
     */
    private processStatisticsJob: Job | null;

    private constructor() {
        this.register = Register.getInstance();
        this.monitorFilePath = this.getMonitoringFilePath();

        this.connection = new IORedis({ maxRetriesPerRequest: null });
        this.queueName = 'BankMonitorQueue';
        this.queue = new Queue(this.queueName, { connection: this.connection });

        // process statistics job initially null
        this.processStatisticsJob = null;
    }

    /**
     * Get path of the monitoring output directory.
     *
     * @returns String representing the path of the monitoring output directory.
     */
    private getMonitoringDirectoryPath() {
        const basePath = path.resolve(__dirname, '..') + '/monitorLogs';

        return basePath;
    }

    /**
     * Get file path of the monitoring output file.
     *
     * @returns String representing the file path of the monitoring output file.
     */
    private getMonitoringFilePath() {
        const filePathMonitorIdentifier = 'monitor';
        const basePath = this.getMonitoringDirectoryPath();
        const filePath = basePath + `/${filePathMonitorIdentifier}.txt`;

        return filePath;
    }

    /**
     * Creates instance of singleton Monitor class.
     */
    private static createInstance(): void {
        BankMonitor.instance = new BankMonitor();
    }

    /**
     * Gets the singleton Monitor class instance.
     */
    public static getInstance(): BankMonitor {
        if (!BankMonitor.instance) {
            this.createInstance();

            return BankMonitor.instance;
        }

        return BankMonitor.instance;
    }

    /**
     * Collects aggregated statistics methods and upsert statistics job into the jobs queue.
     */
    public async collect() {
        // clear monitor file contents
        await this.clearMonitorFile();

        // get aggregated statistics object from the register
        const aggregatedStatisticsObject: () => Promise<{ [key: string]: MonitorableStatistics }> = () => this.register.aggregateStatistics();

        // upsert job scheduler in queue
        this.processStatisticsJob = await this.queue.upsertJobScheduler(MONITOR_SCHEDULER_NAME, {
            every: MONITOR_JOB_DELAY
        }, {
            name: MONITOR_JOB_NAME,
            data: {
                aggregatedStatisticsObject
            }
        });
    }

    /**
     * Create worker to write collected statistics to monitor file.
     */
    public write() {
        try {
            // check that statistics job was initialized and is not null
            if (!this.processStatisticsJob) {
                throw new Error(ERR_STATISTICS_JOB_NOT_INITIALIZED);
            }

            // create worker to execute the statistics job
            const statisticsWorker = new Worker(
                this.queueName,
                async () => {
                    // create the statistics text from the object
                    const statisticsText = this.formatAggregatedStatistics(await this.processStatisticsJob!.data.aggregatedStatisticsObject());
                    // write statistics to monitor file
                    this.writeToMonitorFile(statisticsText);
                },
                { connection: this.connection }
            );

            statisticsWorker.on('error', e => {
                console.log(consoleLogRed, e.message);
            });
        } catch (e) {
            console.log(consoleLogRed, (e as Error).message);
        }
    }

    /**
     * Clears the contents of the monitor file.
     * To be called at the start of the collect method.
     */
    private async clearMonitorFile() {
        // override the file with empty content
        await fs.writeFile(this.monitorFilePath, '', function (err: Error) {
            if (err) {
                console.log(consoleLogRed, err.message);
                return;
            }
        })
    }

    /**
     * Adds padding to statistics name to match the length of the longest statistic name.
     */
    private padStatisticsNames(aggregatedStatisticsObject: { [key: string]: MonitorableStatistics }) {
        // list to store all statistics names to search for the longest one
        const statisticsStrings: string[] = [];
        // find the longest statistics name
        for (const statistics of Object.values(aggregatedStatisticsObject)) {
            for (const statisticsName of Object.keys(statistics)) {
                statisticsStrings.push(statisticsName);
            }
        }
        // get max statistics name length
        const maxLen = getMaxStringLength(statisticsStrings);
        // pad the statistics names
        for (const statistics of Object.values(aggregatedStatisticsObject)) {
            for (const [statisticsName, statisticsValue] of Object.entries(statistics)) {
                delete statistics[statisticsName];
                statistics[padString(statisticsName, maxLen)] = statisticsValue;
            }
        }
    }

    /**
     * Formats an aggregated statistics object to a string to write to monitor file.
     * 
     * @param statisticsObject - The statistics object to format.
     * 
     * @returns Formatted string of statistics.
     */
    private formatAggregatedStatistics(aggregatedStatisticsObject: { [key: string]: MonitorableStatistics }): string {
        // initialize formatted statistics string to be written to file
        let formattedStatisticsString = '';
        // get current timestamp
        const timestamp = this.getTimestamp();
        // append timestamp to beginning of text
        formattedStatisticsString += timestamp + '\n';

        // group statistics by class type
        let groupedAggregatedStatistics: { [key: string]: MonitorableStatistics[] } = {};

        // initialize empty statistics array for each monitorable class type
        for (const monitorableClass of Object.values(MonitorableClass)) {
            groupedAggregatedStatistics[monitorableClass] = []
        }

        // pad statistics object
        this.padStatisticsNames(aggregatedStatisticsObject);

        // process every key value pair of statistics object
        for (const [monitorableClassName, statistics] of Object.entries(aggregatedStatisticsObject)) {
            // add class name util key for each class containing statistics
            statistics['CLASS_NAME'] = monitorableClassName;

            for (const monitorableClass of Object.values(MonitorableClass)) {
                if (monitorableClassName.includes(monitorableClass)) {
                    // add statistic to statistics list of the monitorable class
                    groupedAggregatedStatistics[monitorableClass]?.push(statistics);
                    break;
                }
            }
        }

        // create the statistics tables for the monitorable classes
        const banksTableOne = this.createStatisticsTable([MonitorableClass.bankIssuer, MonitorableClass.bankAcquirerer], groupedAggregatedStatistics, [], [BANK_STATE]);
        formattedStatisticsString += banksTableOne + '\n';
        const banksTableTwo = this.createStatisticsTable([MonitorableClass.bankIssuer, MonitorableClass.bankAcquirerer], groupedAggregatedStatistics, [BANK_STATE]);
        formattedStatisticsString += banksTableTwo + '\n';
        const outletTable = this.createStatisticsTable([MonitorableClass.outlet], groupedAggregatedStatistics);
        formattedStatisticsString += outletTable + '\n';
        const transfondTable = this.createStatisticsTable([MonitorableClass.transfond], groupedAggregatedStatistics);
        formattedStatisticsString += transfondTable + '\n';

        return formattedStatisticsString;
    }

    /**
     * Creates a statistics text table.
     * 
     * @param monitorableColumnNames - Monitorable classes of which statistics' to add to table.
     * @param groupedAggregatedStatistics - Aggregates statistics from which to get the selected montiorable statistics.
     * @param exclude - Optional param representing list of statistics names to exclude from table.
     * @param includeOnly - Optional param representing list of statistics names to include in the table, excluding the others.
     * 
     * @returns Statistics text table.
     */
    private createStatisticsTable(
        monitorableColumnNames: MonitorableClass[],
        groupedAggregatedStatistics: { [key: string]: MonitorableStatistics[] },
        exclude: string[] = [],
        includeOnly: string[] = []
    ): string {
        let t = new Table();
        // iterate through statistics list grouped in the grouped aggregated statistics list
        for (const [monitorableClassName, statisticsArray] of Object.entries(groupedAggregatedStatistics)) {
            // create new table for each type of monitorable class
            // iterate through each statistic in the statistics list to add it to table
            if (isEnumMember(monitorableClassName, MonitorableClass) && monitorableColumnNames.includes(monitorableClassName)) {
                statisticsArray.forEach(function (statistic) {
                    // add table header
                    t.cell('', statistic['CLASS_NAME']);
                    for (const [statisticPropertyName, statisticPropertyValue] of Object.entries(statistic)) {
                        // check if statistic should not be added to table
                        if (
                            (exclude.length && exclude.includes(statisticPropertyName.trim()))    // if statistic is not in the exclude list
                            ||
                            (includeOnly.length && !includeOnly.includes(statisticPropertyName.trim())) // if statistic is not in the include list if populated
                            ||
                            statisticPropertyName === 'CLASS_NAME'  // skip helper class name field
                        ) {
                            continue;   // skip statistics
                        }
                        //else add statistic
                        t.cell(statisticPropertyName, statisticPropertyValue);
                    }
                    t.newRow()
                })
            }
        }

        // transpose table
        return t.printTransposed();
    }

    /**
     * @returns The current timestamp string to write to monitor file.
     */
    private getTimestamp(): string {
        return new Date().toUTCString();
    }

    /**
     * Writes statistics to monitor file.
     */
    private async writeToMonitorFile(formattedStatistics: string) {
        try {
            // check that directory exists
            const basePath = this.getMonitoringDirectoryPath();

            if (!fs.existsSync(basePath)) {  // directory doesn't exist
                // create directory
                fs.mkdirSync(basePath);
            }

            // append to file with write stream
            let writer = fs.createWriteStream(this.monitorFilePath, {
                'flags': 'a'
            });

            writer.on('error', function (err: Error) {
                console.log(consoleLogRed, err.message);

                writer.end();
            })

            writer.write(formattedStatistics);
        } catch (e) {
            console.log(consoleLogRed, (e as Error).message);
        }
    }
}