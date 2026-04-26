import { Dispatch } from "../../../src/Dispatch/Dispatch"
import { StorageNotification } from "../../../src/Storage/StorageTypes";
import { IngredientName } from "../../../src/Ingredient/IngredientEnums";
import { mockNotification } from "../../shared";

describe("Dispatch -> isValidNotification", () => {

  let dispatch: Dispatch;
  let notification: StorageNotification;
  let newNotification: StorageNotification;

  beforeEach(() => {
    dispatch = new Dispatch()
    notification = { ...mockNotification }
  })

  it("should mark it as a valid notification", () => {
    expect(dispatch["isValidNotification"](notification)).toBe(true)
  })

  it("should mark it as invalid notification if the current quantity is less than minimum quantity", () => {
    newNotification = { ...notification, minStorageQuantity: notification.currentQuantity + 1 }
    expect(dispatch["isValidNotification"](newNotification)).toBe(false)
  })

  it("should mark it as invalid notification if the maximum quantity is less than or equal to the minimum quantity", () => {
    newNotification = { ...notification, minStorageQuantity: notification.maxStorageQuantity }
    expect(dispatch["isValidNotification"](newNotification)).toBe(false)
  })

  it("should mark it as invalid notification if the current quantity is greater than maximum quantity", () => {
    newNotification = { ...notification, maxStorageQuantity: notification.currentQuantity - 1 }
    expect(dispatch["isValidNotification"](newNotification)).toBe(false)
  })

  it("should mark it as invalid notification if the ingredient is unknown", () => {
    newNotification = { ...notification, ingredient: "AIRPLANE" as IngredientName }
    expect(dispatch["isValidNotification"](newNotification)).toBe(false)
  })
})