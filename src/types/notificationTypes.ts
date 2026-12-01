import type { Model, Types } from "mongoose";

export interface INotification {
  recipient: Types.ObjectId | string;
  sender: Types.ObjectId | any;
  type: string;
  entityType: Types.ObjectId | string;
  entityId: Types.ObjectId | string;
  message: string;
  isRead: Boolean;
  readAt: Date;
  groupKey: string;
  active: Boolean;
}

// static methods && model itself
export interface NotificationModel extends Model<INotification> {
  createNotification(data: any): any;
}
