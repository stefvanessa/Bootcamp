export enum GoForState{
    IDLE = "IDLE",    // This state is for when the goFor is available, and does not have any orders assigned to it
    ACTIVE = "ACTIVE" // This state is for when the GoFor has an order Assigned to it, that it need to take care of
}