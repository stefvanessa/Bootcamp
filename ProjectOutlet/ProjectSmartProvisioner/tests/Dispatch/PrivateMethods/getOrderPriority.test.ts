import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { BATCH_THRESHOLD, URGENT_THRESHOLD } from "../../../src/config/storageConfig";
import { OrderPriority } from "../../../src/Order/Enums/OrderPriorityEnum";
import { mockNotification } from "../../shared";

describe("Dispatch -> getOrderPriority", () => {

  let dispatch: Dispatch;
  let notification: StorageNotification;
  let newNotification: StorageNotification;

  beforeEach(() => {
    dispatch = new Dispatch()
    notification = { ...mockNotification }
  })

  it("should get an order with NONE as the priority status", () => {
    newNotification = { ...notification, currentQuantity: BATCH_THRESHOLD + 1 }
    expect(dispatch["getOrderPriority"](newNotification)).toBe(OrderPriority.NONE)
  })

  it("should get an order with BATCH as the priority status", () => {
    newNotification = { ...notification, currentQuantity: BATCH_THRESHOLD - 1 }
    expect(dispatch["getOrderPriority"](newNotification)).toBe(OrderPriority.BATCH)
  })

  it("should get an order with URGENT as the priority status", () => {
    newNotification = { ...notification, currentQuantity: URGENT_THRESHOLD - 1 }
    expect(dispatch["getOrderPriority"](newNotification)).toBe(OrderPriority.URGENT)
  })
})