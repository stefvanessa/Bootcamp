"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const chefPoolMessages_1 = require("../src/infoMessages/chefPoolMessages");
let mockChef1;
let mockChef2;
let mockChef3;
let mockChef4;
const minChefsValue = 1;
const maxChefsValue = 1;
const reasonForRemoval = "Chef is very lazy";
beforeEach(() => {
    mockChef1 = {
        name: 'chef1',
        chefID: "chef1ID",
        chefState: enums_1.ChefStateEnum.idle,
        getChefID: () => "chef1ID",
        getChefState: () => enums_1.ChefStateEnum.idle,
    };
    mockChef2 = {
        name: 'chef2',
        chefID: "chef2ID",
        getChefID: () => "chef2ID",
        chefState: enums_1.ChefStateEnum.idle,
        getChefState: () => enums_1.ChefStateEnum.idle,
    };
    mockChef3 = {
        name: 'chef3',
        chefID: "chef3ID",
        getChefID: () => "chef3ID",
        chefState: enums_1.ChefStateEnum.busy,
        getChefState: () => enums_1.ChefStateEnum.busy,
    };
    mockChef4 = {
        name: 'chef4',
        chefID: "chef4ID",
        getChefID: () => "chef4ID",
        chefState: enums_1.ChefStateEnum.idle,
        getChefState: () => enums_1.ChefStateEnum.idle,
    };
});
describe("adds a new chef", () => {
    it("adds a new chef when the maximum capacity was not reached", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        expect(chefPool["addChefs"](mockChef2)).toBe(chefPoolMessages_1.CHEF_ADDED);
    });
    it("adds a new chef when the maximum capacity was reached", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1);
        chefPool["chefs"].push(mockChef2);
        chefPool["chefs"].push(mockChef3);
        expect(chefPool["addChefs"](mockChef4)).toBe(chefPoolMessages_1.CHEF_POOL_MAX_CAPACITY_WAS_REACHED);
    });
    it("adds a chef that already exists", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1);
        expect(chefPool["addChefs"](mockChef1)).toBe(chefPoolMessages_1.PROVIDED_CHEF_ALREADY_EXISTS);
    });
});
describe("handle chefs", () => {
    it("removes all the expired chefs and adds new chefs until the number of chefs will be equal to the max capacity", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1);
        chefPool["chefs"].push(mockChef2);
        chefPool["chefs"].push(mockChef4);
        expect(chefPool.getPoolSize()).toBe(3);
    });
});
describe("removes expired chefs", () => {
    it("removes all the expired chefs, and the number of chefs is bigger than or equal to the minimum capacity", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1);
        chefPool["chefs"].push(mockChef2);
        chefPool["chefs"].push(mockChef3);
        chefPool["chefs"].push(mockChef4);
        chefPool["removeChef"](mockChef2.getChefID());
        expect(chefPool["chefs"]).toEqual([mockChef1, mockChef3, mockChef4]);
    });
});
describe("gets the first idle chef", () => {
    it("there is at leas one idle chef", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1);
        chefPool["chefs"].push(mockChef2);
        chefPool["chefs"].push(mockChef3);
        expect(chefPool.chooseIdleChef()).toBe(mockChef1);
    });
    it("there are no idle chefs", () => {
        const chefPool = new bzl_1.ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef3);
        expect(chefPool.chooseIdleChef()).toBe(null);
    });
});
