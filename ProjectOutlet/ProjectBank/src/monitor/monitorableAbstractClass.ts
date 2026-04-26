import { Register } from ".";
import { EMPTY_STRING } from "../const";
import { Identifiable } from "../identifiable";
import { MonitorableStatistics } from "../types";

/**
 * Base class for subclasses that can be monitored to write their statistics to a file.
 */
export abstract class Monitorable extends Identifiable {
    /**
     * Register used for registering the statistics method of the class.
     */
    protected register: Register;

    /**
     * Name of the monitorable class. Must be set by extending classes.
     */
    protected monitorableClassName: string;

    constructor(id?: string) {
        super(id);

        // initialize register
        this.register = Register.getInstance();

        this.monitorableClassName = EMPTY_STRING;
    }

    /**
     * Registers the statistics method of a Monitorable class in the Register.
     * 
     * @param monitorableClassName - Name of the monitorable class name.
     */
    public registerClassStatistics() {
        const monitorableClassName: string = this.getMonitorableClassName();
        // register the statistics method associated to the class to monitor
        if (monitorableClassName !== EMPTY_STRING) {
            this.register.registerStatistics(monitorableClassName, () => this.getStatistics());
        }
    }

    /**
     * Method to get class relevant statistics.
     * To be implemented by subclasses.
     * 
     * @returns Class relevant statistics object.
     */
    protected abstract getStatistics(): MonitorableStatistics | Promise<MonitorableStatistics>;

    public getMonitorableClassName() {
        return this.monitorableClassName;
    }
}