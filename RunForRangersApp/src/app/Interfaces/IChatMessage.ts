export interface IChatMessage {
  id?: number;
  senderId: number;
  receiverId: number;
  senderName: string;
  content: string;
  sentAt: string | Date;
}