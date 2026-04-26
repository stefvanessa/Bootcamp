import { Order, NewOrderQueue } from "../src/bzl";
import { OrderStatusEnum } from "../src/enums/enums";
import { ORDER_ADDED, PROVIDED_ORDER_ALREADY_EXISTS } from "../src/infoMessages/orderQueueMessages";

let mockOrder1: Order;
let mockOrder2: Order;
let mockOrder3: Order;

let newOrderQueue: NewOrderQueue

const minOrderValue = 2
const maxOrderValue = 3

beforeEach(() => {
    mockOrder1 = {
        orderID: "order1ID",
        orderStatus: OrderStatusEnum.expired,
        getOrderID: () => "order1ID",
        getOrderStatus: () => OrderStatusEnum.expired
    } as unknown as Order;
    mockOrder2 = {
        name: 'order2ID',
        orderStatus: OrderStatusEnum.new,
        getOrderID: () => "order2ID",
        getOrderStatus: () => OrderStatusEnum.new
    } as unknown as Order;
    mockOrder3 = {
        name: 'order3ID',
        orderStatus: OrderStatusEnum.new,
        getOrderID: () => "order3ID",
        getOrderStatus: () => OrderStatusEnum.new
    } as unknown as Order;

    newOrderQueue = new NewOrderQueue();
})

describe("adds a new order at the end of the order queue", () => {
    it("adds a new order", () => {
        
        expect(newOrderQueue.enqueue(mockOrder1)).toBe(ORDER_ADDED)
        expect(newOrderQueue["head"]).toBe(mockOrder1)
        expect(newOrderQueue["tail"]).toBe(mockOrder1)
    })
    it("does not add because the order already exists", () => {
        newOrderQueue.enqueue(mockOrder1)
        expect(newOrderQueue.enqueue(mockOrder1)).toBe(PROVIDED_ORDER_ALREADY_EXISTS)
        expect(newOrderQueue["head"]).toBe(mockOrder1)
        expect(newOrderQueue["tail"]).toBe(mockOrder1)
    })
})

describe("removes the order from the first position", () => {
    it("removes the first order and returns it, and there are multiple orders left", () => {
        newOrderQueue.enqueue(mockOrder1)
        newOrderQueue.enqueue(mockOrder2)
        expect(newOrderQueue.dequeue()).toBe(mockOrder1)
        expect(newOrderQueue["head"]).toBe(mockOrder2)
        expect(newOrderQueue["tail"]).toBe(mockOrder2)
    })
    it("removes the first order and returns it, and now there are no orders left", () => {
        newOrderQueue.enqueue(mockOrder1)
        expect(newOrderQueue.dequeue()).toBe(mockOrder1)
        expect(newOrderQueue["head"]).toBe(null)
        expect(newOrderQueue["tail"]).toBe(null)
    })
    it("does not remove because the queue is empty", () => {
        expect(newOrderQueue.dequeue()).toBe(null)
        expect(newOrderQueue["head"]).toBe(null)
        expect(newOrderQueue["tail"]).toBe(null)
    })
})