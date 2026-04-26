import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { randomUUID } from "crypto";
import { mockNotification } from "../../shared";

describe("Dispatch -> clearNotification", () => {

  let dispatch: Dispatch;
  let notification: StorageNotification;
  beforeEach(() => {
    dispatch = new Dispatch;
    notification = { ...mockNotification }
  })

  it("should remove the notification if it is still the most recent one", () => {
    let newNotification = { ...notification };
    dispatch["dispatchNotifications"].set(newNotification.ingredient, newNotification);
    expect(dispatch["clearNotification"](newNotification)).toBe(true);
    expect(dispatch["dispatchNotifications"].has(newNotification.ingredient)).toBe(false);
  })

  it("should not remove the notification if a newer one arrived for the same ingredient", () => {
    let newNotification = { ...notification, id: randomUUID() };
    dispatch["dispatchNotifications"].set(newNotification.ingredient, newNotification);
    expect(dispatch["clearNotification"](notification)).toBe(false);
    expect(dispatch["dispatchNotifications"].has(newNotification.ingredient)).toBe(true);
  })
})