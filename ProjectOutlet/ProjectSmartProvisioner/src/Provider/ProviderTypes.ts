import { Order } from "../Order/OrderType";

export type ProviderOrder = {
  order: Order;
  sentQuantity: number;
  isFinalOrder:boolean;
}