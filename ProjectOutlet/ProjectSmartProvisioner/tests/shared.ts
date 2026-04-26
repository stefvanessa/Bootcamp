import { randomUUID } from "node:crypto"
import { IngredientName } from "../src/Ingredient/IngredientEnums"
import { OrderPriority } from "../src/Order/Enums/OrderPriorityEnum"
import { OrderStatus } from "../src/Order/Enums/OrderStatusEnum"
import { StorageNotification } from "../src/Storage/StorageTypes"
import { Provider } from "../src/Provider/Provider"
import { ProviderNames } from "../src/Provider/ProviderEnums"
//import { AUCHAN, KAUFLAND, LIDL } from "../src/config/provider.config"
import { Order } from "../src/Order/OrderType"
import { BATCH_THRESHOLD, URGENT_THRESHOLD } from "../src/config/storageConfig"
import { getProviders } from "../src/config/provider.config"

export const mockOrder1 = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  requiredQuantity: 80,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PROCESSING,
}

export const mockOrder2 = {
  id: randomUUID(),
  ingredient: IngredientName.CUCUMBER,
  requiredQuantity: 100,
  priority: OrderPriority.URGENT,
  status: OrderStatus.COMPLETED,
}

export const mockOrder3 = {
  id: randomUUID(),
  ingredient: IngredientName.CARROT,
  requiredQuantity: 40,
  priority: OrderPriority.BATCH,
  status: OrderStatus.CANCELLED,
}

export const mockOrder4 = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  requiredQuantity: 40,
  status: OrderStatus.PROCESSING,
  priority: OrderPriority.URGENT
}

export const mockOrder5 = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  requiredQuantity: 30,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PENDING,
}

export const mockOrder6 = {
  id: randomUUID(),
  ingredient: IngredientName.CUCUMBER,
  requiredQuantity: 50,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PENDING,
}

export const mockOrder7 = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  requiredQuantity: 50,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PENDING,
}

export const mockOrder8 = {
  id: randomUUID(),
  ingredient: IngredientName.CABBAGE,
  requiredQuantity: 50,
  priority: OrderPriority.URGENT,
  status: OrderStatus.CANCELLED,
}

export const mockOrder9 = {
  id: "AAA",
  ingredient: IngredientName.BACON,
  requiredQuantity: 20,
  status: OrderStatus.COMPLETED,
  priority: OrderPriority.URGENT
}

export const mockOrder10 = {
  id: randomUUID(),
  ingredient: IngredientName.BACON,
  requiredQuantity: 25,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,
}

export const mockOrder11 = {
  id: randomUUID(),
  ingredient: IngredientName.BREAD,
  requiredQuantity: 30,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PENDING,
}

export const mockOrder12 = {
  id: randomUUID(),
  ingredient: IngredientName.CHEESE,
  requiredQuantity: 30,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PROCESSING,
}

export const mockOrder13 = {
  id: randomUUID(),
  ingredient: IngredientName.BREAD,
  requiredQuantity: 40,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PROCESSING,
}

export const mockOrder14 = {
  id: randomUUID(),
  ingredient: IngredientName.LETTUCE,
  requiredQuantity: 10,
  priority: OrderPriority.URGENT,
  status: OrderStatus.PENDING,
}

export const mockOrder15 = {
  id: randomUUID(),
  ingredient: IngredientName.BACON,
  requiredQuantity: 40,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,
}

export const mockOrder16 = {
  id: randomUUID(),
  ingredient: IngredientName.BREAD,
  requiredQuantity: 100,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,
}

export const mockOrder17 = {
  id: randomUUID(),
  ingredient: IngredientName.FISH,
  requiredQuantity: 20,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,
}

export const mockOrder18: Order = {
  id: randomUUID(),
  ingredient: IngredientName.LETTUCE,
  requiredQuantity: 20,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,

}

export const mockOrder19: Order = {
  id: randomUUID(),
  ingredient: IngredientName.GARLIC,
  requiredQuantity: 10,
  priority: OrderPriority.BATCH,
  status: OrderStatus.PROCESSING,
}

export const mockProviderOrder = {
  order: {
    id: "1234",
    ingredient: IngredientName.BACON,
    requiredQuantity: 5,
    status: OrderStatus.PAID,
    priority: OrderPriority.BATCH
  },
  sentQuantity: 5,
  isFinalOrder: false
}

export const mockProviderOrder1 = {
  order: {
    id: "1234",
    ingredient: "AIRPLANE" as IngredientName,
    requiredQuantity: 20,
    status: OrderStatus.PAID,
    priority: OrderPriority.URGENT
  },
  sentQuantity: 20,
  isFinalOrder: true
};
export const mockProviderOrder2 = {
  order: {
    id: "1234",
    ingredient: IngredientName.BACON,
    requiredQuantity: 20,
    status: OrderStatus.PAID,
    priority: OrderPriority.URGENT
  },
  sentQuantity: 20,
  isFinalOrder: true
};

export const mockProviderOrder3 = {
  order: {
    id: "1234",
    ingredient: IngredientName.BACON,
    requiredQuantity: 20,
    status: OrderStatus.PAID,
    priority: OrderPriority.URGENT
  },
  sentQuantity: 20,
  isFinalOrder: true
}

export const mockNotification = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  currentQuantity: 20,
  maxStorageQuantity: 100,
  minStorageQuantity: 0,
}
export const mockNotification1 = {
  id: randomUUID(),
  ingredient: IngredientName.TOMATO,
  currentQuantity: 3,
  minStorageQuantity: 0,
  maxStorageQuantity: 10,
}

export const mockNotification2 = {
  id: randomUUID(),
  ingredient: IngredientName.TURKEY,
  currentQuantity: 3,
  minStorageQuantity: 0,
  maxStorageQuantity: 10,
}

export const mockNotification3 = {
  id: randomUUID(),
  ingredient: IngredientName.ONION,
  currentQuantity: 3,
  minStorageQuantity: 0,
  maxStorageQuantity: 10,
}

export const mockNotification4 = {} as StorageNotification;

export const mockNotification5 = {
  id: randomUUID(),
  ingredient: IngredientName.CUCUMBER,
  currentQuantity: -1,
  minStorageQuantity: 110,
  maxStorageQuantity: 10,
}

export const mockNotification6 = {
  id: "1234",
  ingredient: IngredientName.BACON,
  currentQuantity: BATCH_THRESHOLD - 1,
  maxStorageQuantity: 100,
  minStorageQuantity: 0,
};

export const mockNotification7 = {
  id: "1234",
  ingredient: IngredientName.BACON,
  currentQuantity: URGENT_THRESHOLD + 1,
  maxStorageQuantity: 100,
  minStorageQuantity: 0,
};

export const mockNotification8 = {
  id: "1234",
  ingredient: IngredientName.BACON,
  currentQuantity: URGENT_THRESHOLD - 1,
  maxStorageQuantity: 100,
  minStorageQuantity: 0,
};

export function makeLIDL() {
  return new Provider(ProviderNames.LIDL, [
    { name: IngredientName.BACON, price: 10, quantity: 25, stockLimit: 100 },
    { name: IngredientName.SALAMI, price: 4, quantity: 23, stockLimit: 100 },
    { name: IngredientName.LETTUCE, price: 2, quantity: 15, stockLimit: 100 },
  ], 8000);
}
export function makeKAUFLAND() {
  return new Provider(ProviderNames.KAUFLAND, [
    { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 },
    { name: IngredientName.SALAMI, price: 7, quantity: 43, stockLimit: 100 },
    { name: IngredientName.BREAD, price: 2, quantity: 30, stockLimit: 100 },
    { name: IngredientName.LETTUCE, price: 3, quantity: 0, stockLimit: 100 },
  ], 9000);
}
export function makeAUCHAN() {
  return new Provider(ProviderNames.AUCHAN, [
    { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 }, // cheapest bacon
    { name: IngredientName.SALAMI, price: 6, quantity: 28, stockLimit: 100 },
    { name: IngredientName.BREAD, price: 1, quantity: 20, stockLimit: 100 }
  ], 6000);
}

const providers = getProviders()
export const providerList1 = [
  { provider: makeLIDL() /*LIDL*/, ingredient: { name: IngredientName.BACON, price: 10, quantity: 25, stockLimit: 100 } },
  { provider: makeKAUFLAND() /*KAUFLAND*/, ingredient: { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 } },
  { provider: makeAUCHAN() /*AUCHAN*/, ingredient: { name: IngredientName.BACON, price: 4, quantity: 30, stockLimit: 100 } },
];

export const providerList2 = [
  { provider: makeLIDL() /*LIDL*/, ingredient: { name: IngredientName.BACON, price: 10, quantity: 25, stockLimit: 100 } },
  { provider: makeKAUFLAND() /*KAUFLAND*/, ingredient: { name: IngredientName.BACON, price: 9, quantity: 55, stockLimit: 100 } },
];

export const mockBacon = {
  name: IngredientName.BACON,
  price: 10,
  quantity: 50,
  stockLimit: 100,
}

export const mockSalami = {
  name: IngredientName.SALAMI,
  price: 7,
  quantity: 30,
  stockLimit: 100,
}

