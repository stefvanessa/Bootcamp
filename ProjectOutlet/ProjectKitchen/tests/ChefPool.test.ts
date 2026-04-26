import { Chef, ChefPool } from "../src/bzl";
import { ChefStateEnum } from "../src/enums/enums";
import { CHEF_ADDED, CHEF_POOL_MAX_CAPACITY_WAS_REACHED, PROVIDED_CHEF_ALREADY_EXISTS } from "../src/infoMessages/chefPoolMessages";

let mockChef1: Chef
let mockChef2: Chef
let mockChef3: Chef
let mockChef4: Chef

const minChefsValue = 1
const maxChefsValue = 1

const reasonForRemoval = "Chef is very lazy"

beforeEach(() => {
    mockChef1 = {
        name: 'chef1',
        chefID: "chef1ID",
        chefState: ChefStateEnum.idle,
        getChefID: () => "chef1ID",
        getChefState: () => ChefStateEnum.idle,
    } as unknown as Chef;
    mockChef2 = {
        name: 'chef2',
        chefID: "chef2ID",
        getChefID: () => "chef2ID",
        chefState: ChefStateEnum.idle,
        getChefState: () => ChefStateEnum.idle,
    } as unknown as Chef;
    mockChef3 = {
        name: 'chef3',
        chefID: "chef3ID",
        getChefID: () => "chef3ID",
        chefState: ChefStateEnum.busy,
        getChefState: () => ChefStateEnum.busy,
    } as unknown as Chef;
    mockChef4 = {
        name: 'chef4',
        chefID: "chef4ID",
        getChefID: () => "chef4ID",
        chefState: ChefStateEnum.idle,
        getChefState: () => ChefStateEnum.idle,
    } as unknown as Chef;
})

describe("adds a new chef", () => {
    it("adds a new chef when the maximum capacity was not reached", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        expect(chefPool["addChefs"](mockChef2)).toBe(CHEF_ADDED);
    })
    it("adds a new chef when the maximum capacity was reached", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1)
        chefPool["chefs"].push(mockChef2)
        chefPool["chefs"].push(mockChef3)
        expect(chefPool["addChefs"](mockChef4)).toBe(CHEF_POOL_MAX_CAPACITY_WAS_REACHED);
    })
    it("adds a chef that already exists", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1)
        expect(chefPool["addChefs"](mockChef1)).toBe(PROVIDED_CHEF_ALREADY_EXISTS);
    })
})

describe("handle chefs", () => {
    it("removes all the expired chefs and adds new chefs until the number of chefs will be equal to the max capacity", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1)
        chefPool["chefs"].push(mockChef2)
        chefPool["chefs"].push(mockChef4)
        expect(chefPool.getPoolSize()).toBe(3);
    })
})

describe("removes expired chefs", () => {
    it("removes all the expired chefs, and the number of chefs is bigger than or equal to the minimum capacity", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1)
        chefPool["chefs"].push(mockChef2)
        chefPool["chefs"].push(mockChef3)
        chefPool["chefs"].push(mockChef4)
        chefPool["removeChef"](mockChef2.getChefID())
        expect(chefPool["chefs"]).toEqual([mockChef1, mockChef3, mockChef4]);
    })
})

describe("gets the first idle chef", () => {
    it("there is at leas one idle chef", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef1)
        chefPool["chefs"].push(mockChef2)
        chefPool["chefs"].push(mockChef3)
        expect(chefPool.chooseIdleChef()).toBe(mockChef1);
    })
    it("there are no idle chefs", () => {
        const chefPool = new ChefPool(minChefsValue, maxChefsValue);
        chefPool["chefs"].push(mockChef3)
        expect(chefPool.chooseIdleChef()).toBe(null);
    })
})