"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Register = void 0;
const monitor_1 = require("../../monitor/monitor");
class Register {
    constructor() { }
    aggregate(...arg) {
        let monitorStats = {};
        arg.forEach((str) => {
            if (monitor_1.monitoringMethods.has(str)) {
                monitorStats = { ...monitorStats, ...monitor_1.monitoringMethods.get(str)() };
            }
        });
        return monitorStats;
    }
}
exports.Register = Register;
