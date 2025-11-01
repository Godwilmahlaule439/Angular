import { Injectable } from '@angular/core';
import { BehaviorSubject, delay, of } from 'rxjs';
import { IChatUser } from '../Interfaces/IChatUser';
import { IChatMessage } from '../Interfaces/IChatMessage';

@Injectable({
  providedIn: 'root'
})
export class ChatMockService {
  public onlineAdmins$ = new BehaviorSubject<IChatUser[]>([]);
  public allAdmins$ = new BehaviorSubject<IChatUser[]>([]);
  public messages$ = new BehaviorSubject<IChatMessage[]>([]);

  private mockAdmins: IChatUser[] = [
    { userId: 1, firstName: 'John', surname: 'Smith' },
    { userId: 2, firstName: 'Sarah', surname: 'Johnson' },
    { userId: 3, firstName: 'Mike', surname: 'Wilson' },
    { userId: 4, firstName: 'Emily', surname: 'Davis' }
  ];

  private mockMessages: IChatMessage[] = [
    {
      id: 1,
      senderId: 1,
      receiverId: 2,
      senderName: 'John',
      content: 'Hey Sarah, how are the new product listings coming along?',
      sentAt: new Date(Date.now() - 3600000) // 1 hour ago
    },
    {
      id: 2,
      senderId: 2,
      receiverId: 1,
      senderName: 'Sarah',
      content: 'Hi John! They\'re progressing well. I should have them ready by end of day.',
      sentAt: new Date(Date.now() - 3300000) // 55 minutes ago
    },
    {
      id: 3,
      senderId: 1,
      receiverId: 2,
      senderName: 'John',
      content: 'Perfect! Let me know if you need any help with the validation.',
      sentAt: new Date(Date.now() - 3000000) // 50 minutes ago
    }
  ];

  constructor() {}

  public startConnection(currentUser: IChatUser): Promise<void> {
    console.log('Mock: Starting connection for user:', currentUser);
    
    // Simulate connection delay
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Mock: SignalR connected');
        
        // Filter out current user from admins list
        const otherAdmins = this.mockAdmins.filter(admin => admin.userId !== currentUser.userId);
        this.allAdmins$.next(otherAdmins);
        
        // Simulate some admins being online
        const onlineAdmins = otherAdmins.slice(0, 2); // First 2 admins are online
        this.onlineAdmins$.next(onlineAdmins);
        
        resolve();
      }, 1000);
    });
  }

  public sendMessage(senderId: number, receiverId: number, content: string): Promise<void> {
    console.log('Mock: Sending message:', { senderId, receiverId, content });
    
    return new Promise((resolve) => {
      setTimeout(() => {
        // Find sender name
        const sender = this.mockAdmins.find(admin => admin.userId === senderId);
        const senderName = sender ? sender.firstName : 'Unknown';
        
        // Create new message
        const newMessage: IChatMessage = {
          id: Date.now(), // Simple ID generation
          senderId,
          receiverId,
          senderName,
          content,
          sentAt: new Date()
        };
        
        // Add to messages
        const currentMessages = this.messages$.value;
        this.messages$.next([...currentMessages, newMessage]);
        
        // Simulate automatic reply after 2 seconds (for demo purposes)
        setTimeout(() => {
          const receiver = this.mockAdmins.find(admin => admin.userId === receiverId);
          if (receiver) {
            const autoReply: IChatMessage = {
              id: Date.now() + 1,
              senderId: receiverId,
              receiverId: senderId,
              senderName: receiver.firstName,
              content: `Thanks for your message! I'll get back to you soon.`,
              sentAt: new Date()
            };
            
            const updatedMessages = this.messages$.value;
            this.messages$.next([...updatedMessages, autoReply]);
          }
        }, 2000);
        
        resolve();
      }, 500);
    });
  }

  public fetchChatHistory(senderId: number, receiverId: number): void {
    console.log('Mock: Fetching chat history:', { senderId, receiverId });
    
    // Filter messages for this conversation
    const conversationMessages = this.mockMessages.filter(msg => 
      (msg.senderId === senderId && msg.receiverId === receiverId) ||
      (msg.senderId === receiverId && msg.receiverId === senderId)
    ).sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
    
    // Simulate delay
    setTimeout(() => {
      this.messages$.next(conversationMessages);
    }, 500);
  }

  public fetchAllAdmins(): void {
    console.log('Mock: Fetching all admins');
    // This is typically called after connection, so we don't need to do anything
    // as it's already handled in startConnection
  }

  public disconnect(): void {
    console.log('Mock: Disconnecting');
    this.onlineAdmins$.next([]);
  }

  public isConnected(): boolean {
    return true; // Always connected in mock
  }
}
