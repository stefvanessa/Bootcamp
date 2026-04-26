import { MonitorableStatistics } from "../types";

/**
 * Singleton register class used for monitoring statistics.
 * Registers classes' statisticts methods and aggregates them for usage by the Monitor class.
 */
export class Register {
    /**
    * Singleton Register instance.
    */
    static instance: Register;

    /**
     * Registrar of aggregated class statistics methods.
     */
    private statisticsMethods: Map<string, () => MonitorableStatistics | Promise<MonitorableStatistics>>;

    private constructor() {
        // initialize empty statistics methods registrar
        this.statisticsMethods = new Map<string, () => MonitorableStatistics>();
    }

    /**
     * Creates instance of singleton Register class.
     */
    private static createInstance(): void {
        Register.instance = new Register();
    }

    /**
     * Gets the singleton Register class instance.
     */
    public static getInstance(): Register {
        if (!Register.instance) {
            this.createInstance();

            return Register.instance;
        }

        return Register.instance;
    }

    /**
     * Registers a class' getStatistics method in the registrar.
     * Only registers the method if the class is not already registered.
     * 
     * @returns Boolean indicating successful statistics method registering.
     */
    public registerStatistics(monitorableClassName: string, classStatisticsMethod: () => MonitorableStatistics | Promise<MonitorableStatistics>): boolean {
        if (this.statisticsMethods.has(monitorableClassName)) { // class already has a statistics method registered
            return false;
        }

        this.statisticsMethods.set(monitorableClassName, classStatisticsMethod);
        return true;
    }

    /**
     * @returns Aggregated statistics from all registered methods.
     */
    public async aggregateStatistics(): Promise<{ [key: string]: MonitorableStatistics }> {
        let aggregatedStatistics: { [key: string]: MonitorableStatistics } = {};

        // iterate through statistics methods for each registered class and get statistics value
        for (const [monitorableClassName, statisticsMethod] of this.statisticsMethods) {
            aggregatedStatistics[monitorableClassName] = await statisticsMethod();
        }

        return aggregatedStatistics;
    }
}