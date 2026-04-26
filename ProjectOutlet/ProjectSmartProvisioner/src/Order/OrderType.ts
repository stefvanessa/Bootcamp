import { IngredientName } from "../Ingredient/IngredientEnums";
import { OrderStatus } from "./Enums/OrderStatusEnum";
import { OrderPriority } from "./Enums/OrderPriorityEnum";

export type Order = {
  id: string;
  ingredient: IngredientName;
  requiredQuantity: number;
  priority: OrderPriority;
  status: OrderStatus;
};
