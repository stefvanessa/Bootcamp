import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { activeOrders, activeOrdersHandler, notificationQueue } from "../../../src/shared/intermediateObjects";
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { Order } from "../../../src/Order/OrderType";
import { mockNotification1, mockNotification2, mockNotification3, mockNotification4, mockNotification5, mockOrder9 } from "../../shared";

describe("Dispatch -> ingestNotifications()", () => {

  let dispatch: Dispatch;
  let notification1: StorageNotification;
  let notification2: StorageNotification;
  let notification3: StorageNotification;
  let notification4: StorageNotification;
  let notification5: StorageNotification;
  let order1: Order;

  beforeEach(() => {
    dispatch = new Dispatch();
    notificationQueue.length = 0;
    activeOrders.clear();

    jest.spyOn(global, "setTimeout").mockImplementation((fn: any) => {
      fn();
      return 0 as any;
    })

    order1 = { ...mockOrder9 }

    notification1 = { ...mockNotification1 }
    notification2 = { ...mockNotification2 }
    notification3 = { ...mockNotification3 }
    notification4 = { ...mockNotification4 }
    notification5 = { ...mockNotification5 }

    notificationQueue.push(notification1, notification2, notification3, notification4, notification5);
    dispatch["pendingOrders"].push(order1);
    activeOrdersHandler.add(order1.id);
  });

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("should drain the entire notification queue", () => {
    const promise = dispatch.ingestNotifications();
    return promise.then(() => {
      expect(notificationQueue.length).toBe(0);
    })
  })

  it("should populate dispatcher's internal map with the valid notifications from the notification queue", () => {
    const promise = dispatch.ingestNotifications();
    return expect(promise).resolves.toBe(3)
  })

  it("should clear the completed orders saved internally in the dispatcher before processing any new notification", () => {
    const promise = dispatch.ingestNotifications();
    return promise.then(() => {
      expect(dispatch["pendingOrders"].some(order => order.id === order1.id)).toBe(false);
      expect(activeOrdersHandler.has(order1.id)).toBe(false);
    })
  })
})