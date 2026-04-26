"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bzl_1 = require("../src/bzl");
const enums_1 = require("../src/enums/enums");
const orderQueueMessages_1 = require("../src/infoMessages/orderQueueMessages");
let mockOrder1;
let mockOrder2;
let mockOrder3;
let newOrderQueue;
const minOrderValue = 2;
const maxOrderValue = 3;
beforeEach(() => {
    mockOrder1 = {
        orderID: "order1ID",
        orderStatus: enums_1.OrderStatusEnum.expired,
        getOrderID: () => "order1ID",
        getOrderStatus: () => enums_1.OrderStatusEnum.expired
    };
    mockOrder2 = {
        name: 'order2ID',
        orderStatus: enums_1.OrderStatusEnum.new,
        getOrderID: () => "order2ID",
        getOrderStatus: () => enums_1.OrderStatusEnum.new
    };
    mockOrder3 = {
        name: 'order3ID',
        orderStatus: enums_1.OrderStatusEnum.new,
        getOrderID: () => "order3ID",
        getOrderStatus: () => enums_1.OrderStatusEnum.new
    };
    newOrderQueue = new bzl_1.NewOrderQueue();
});
describe("adds a new order at the end of the order queue", () => {
    it("adds a new order", () => {
        expect(newOrderQueue.enqueue(mockOrder1)).toBe(orderQueueMessages_1.ORDER_ADDED);
        expect(newOrderQueue["head"]).toBe(mockOrder1);
        expect(newOrderQueue["tail"]).toBe(mockOrder1);
    });
    it("does not add because the order already exists", () => {
        newOrderQueue.enqueue(mockOrder1);
        expect(newOrderQueue.enqueue(mockOrder1)).toBe(orderQueueMessages_1.PROVIDED_ORDER_ALREADY_EXISTS);
        expect(newOrderQueue["head"]).toBe(mockOrder1);
        expect(newOrderQueue["tail"]).toBe(mockOrder1);
    });
});
describe("removes the order from the first position", () => {
    it("removes the first order and returns it, and there are multiple orders left", () => {
        newOrderQueue.enqueue(mockOrder1);
        newOrderQueue.enqueue(mockOrder2);
        expect(newOrderQueue.dequeue()).toBe(mockOrder1);
        expect(newOrderQueue["head"]).toBe(mockOrder2);
        expect(newOrderQueue["tail"]).toBe(mockOrder2);
    });
    it("removes the first order and returns it, and now there are no orders left", () => {
        newOrderQueue.enqueue(mockOrder1);
        expect(newOrderQueue.dequeue()).toBe(mockOrder1);
        expect(newOrderQueue["head"]).toBe(null);
        expect(newOrderQueue["tail"]).toBe(null);
    });
    it("does not remove because the queue is empty", () => {
        expect(newOrderQueue.dequeue()).toBe(null);
        expect(newOrderQueue["head"]).toBe(null);
        expect(newOrderQueue["tail"]).toBe(null);
    });
});
