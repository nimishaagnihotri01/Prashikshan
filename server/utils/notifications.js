import Notification from "../models/Notification.js";

export const createNotification = async ({
  recipient,
  type,
  title,
  message = "",
  application = null,
}) => {
  if (!recipient || !type || !title) return null;

  return Notification.create({
    recipient,
    type,
    title,
    message,
    application,
  });
};

export const createNotifications = async (notifications) => {
  const validNotifications = notifications.filter(
    (notification) => notification?.recipient && notification?.type && notification?.title
  );

  if (validNotifications.length === 0) return [];

  return Notification.insertMany(validNotifications, { ordered: false });
};
