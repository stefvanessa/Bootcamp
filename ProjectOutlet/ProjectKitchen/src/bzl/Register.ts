import { monitoringMethods } from "../../monitor/monitor";

export class Register {

    constructor() {}
    
    aggregate(...arg: string[]): object {
        let monitorStats = {};
        arg.forEach((str)=>{
            if(monitoringMethods.has(str)){
                monitorStats = { ...monitorStats, ...monitoringMethods.get(str)!() }
            }
        })
        return monitorStats;
    }
}