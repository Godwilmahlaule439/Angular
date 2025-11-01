import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
import { IChatUser } from '../Interfaces/IChatUser';
import { IChatMessage } from '../Interfaces/IChatMessage';
import { UserService } from './user.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private hubConnection!: signalR.HubConnection;

  public onlineAdmins$ = new BehaviorSubject<IChatUser[]>([]);
  public allAdmins$ = new BehaviorSubject<IChatUser[]>([]);
  public messages$ = new BehaviorSubject<IChatMessage[]>([]);

  constructor(
    private userService: UserService,
    private http: HttpClient,
    private notificationService: NotificationService
  ) {
    this.loadAllAdmins();
  }

  // Load all admins using Angular HttpClient
  private loadAllAdmins(): void {
    this.userService.GetAllAdmins().subscribe({
      next: (response: any) => {
        console.log('Raw admin response:', response);
        
        // Transform API response to IChatUser format
        if (response && Array.isArray(response)) {
          const admins: IChatUser[] = response.map((admin: any) => ({
            userId: admin.userId,
            firstName: admin.firstName,
            surname: admin.surname,
            email: admin.email,
            isOnline: false // Will be updated by SignalR
          }));
          
          this.allAdmins$.next(admins);
          console.log('Loaded admins:', admins);
        } else {
          console.warn('Unexpected admin response format:', response);
          this.allAdmins$.next([]);
        }
      },
      error: (error: any) => {
        console.error('Error loading admins:', error);
        this.allAdmins$.next([]);
      }
    });
  }

  public startConnection(currentUser: IChatUser): Promise<void> {
    if (!currentUser?.userId) {
      console.error('currentUser is missing userId!');
      return Promise.reject('Invalid user data');
    }

    console.log('Starting SignalR connection for user:', currentUser);

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`https://localhost:7158/chatHub?userId=${currentUser.userId}`)
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information) // Add detailed logging
      .build();

    const connectionPromise = this.hubConnection
      .start()
      .then(() => {
        console.log('SignalR connected successfully');
        this.setupEventHandlers();
        
        // Register user as online after connection
        this.registerUserOnline(currentUser);
      })
      .catch(err => {
        console.error('SignalR connection error:', err);
        throw err;
      });

    return connectionPromise;
  }

  // Register user as online - simplified approach
  private registerUserOnline(currentUser: IChatUser): void {
    if (!this.hubConnection) return;
    
    console.log('User registration handled automatically by OnConnectedAsync');
    console.log('Connection includes userId in query string:', currentUser.userId);
    
    // The ChatHub automatically handles user registration in OnConnectedAsync
    // Just request the current online admins list
    this.requestOnlineUsers();
  }

  // Method to discover available hub methods
  private discoverHubMethods(): void {
    console.log('Discovering available SignalR hub methods...');
    
    // Based on ChatHub.cs, only test the methods that actually exist
    const actualMethods = [
      'SendMessage',
      'GetOnlineAdmins'
    ];

    // Test each method to see what exists
    actualMethods.forEach(async (methodName) => {
      try {
        if (methodName === 'GetOnlineAdmins') {
          const result = await this.hubConnection.invoke(methodName);
          console.log(`✅ Hub method works: ${methodName}`, result);
        } else if (methodName === 'SendMessage') {
          // Don't actually send, just test method existence
          console.log(`✅ Hub method exists: ${methodName} (requires parameters)`);
        }
      } catch (err: any) {
        if (err.message && err.message.includes('Method does not exist')) {
          console.log(`❌ Hub method does not exist: ${methodName}`);
        } else {
          console.log(`🔧 Hub method exists but failed: ${methodName}`, err.message);
        }
      }
    });
  }

  // Request current online users - use the actual hub method
  private requestOnlineUsers(): void {
    if (!this.hubConnection) return;
    
    console.log('Requesting current online admins...');
    
    // Use the actual method from ChatHub.cs
    this.hubConnection.invoke('GetOnlineAdmins')
      .then((admins: any[]) => {
        console.log('Received online admins from hub:', admins);
        
        if (admins && Array.isArray(admins)) {
          // Transform the response to match IChatUser format
          // Hub returns: { UserId, Name }
          const onlineUsers: IChatUser[] = admins.map(admin => {
            const nameParts = admin.Name.split(' ');
            return {
              userId: admin.UserId,
              firstName: nameParts[0] || '',
              surname: nameParts.slice(1).join(' ') || ''
            };
          });
          
          this.onlineAdmins$.next(onlineUsers);
          console.log('Processed online admins:', onlineUsers);
        }
      })
      .catch(err => {
        console.error('Failed to get online admins:', err);
      });
  }

  // Helper method to try multiple hub method names
  private async tryHubMethods(methodNames: string[], operation: string, ...args: any[]): Promise<any> {
    for (let i = 0; i < methodNames.length; i++) {
      const methodName = methodNames[i];
      try {
        console.log(`Trying hub method: ${methodName} for ${operation}`, args.length > 0 ? 'with args:' : '', args);
        const result = await this.hubConnection.invoke(methodName, ...args);
        console.log(`Success with method: ${methodName}`);
        return result;
      } catch (err: any) {
        console.log(`Method ${methodName} failed:`, err.message || err);
        
        // If this was the last method, throw the error
        if (i === methodNames.length - 1) {
          throw err;
        }
      }
    }
  }

  private setupEventHandlers(): void {
    if (!this.hubConnection) return;

    console.log('Setting up SignalR event handlers for ChatHub...');

    // Handle ReceiveMessage event - exact format from ChatHub.cs
    this.hubConnection.on('ReceiveMessage', (messageData: any) => {
      console.log('ReceiveMessage event received:', messageData);
      
      // Transform the hub message format to IChatMessage
      const msg: IChatMessage = {
        id: messageData.Id,
        senderId: messageData.SenderId,
        receiverId: messageData.ReceiverId,
        content: messageData.Content,
        sentAt: messageData.SentAt,
        senderName: messageData.SenderName
      };
      
      const current = this.messages$.value;
      this.messages$.next([...current, msg]);
      
      // Show notification for new message
      this.notificationService.showInfo(
        'New Message',
        `${messageData.SenderName}: ${messageData.Content.substring(0, 50)}${messageData.Content.length > 50 ? '...' : ''}`,
        'View'
      );
    });

    // Handle AdminOnline event - exact format from ChatHub.cs: AdminOnline(userId, fullName)
    this.hubConnection.on('AdminOnline', (userId: number, fullName: string) => {
      console.log('AdminOnline event received:', { userId, fullName });
      
      const current = this.onlineAdmins$.value;
      if (!current.some(u => u.userId === userId)) {
        // Split the full name to get first and last name
        const nameParts = fullName.split(' ');
        const newAdmin: IChatUser = {
          userId: userId,
          firstName: nameParts[0] || '',
          surname: nameParts.slice(1).join(' ') || ''
        };
        
        const updatedList = [...current, newAdmin];
        this.onlineAdmins$.next(updatedList);
        console.log('Updated online admins:', updatedList);
      }
    });

    // Handle AdminOffline event - exact format from ChatHub.cs: AdminOffline(userId)
    this.hubConnection.on('AdminOffline', (userId: number) => {
      console.log('AdminOffline event received:', userId);
      const current = this.onlineAdmins$.value.filter(u => u.userId !== userId);
      this.onlineAdmins$.next(current);
      console.log('Updated online admins after offline:', current);
    });

    console.log('SignalR event handlers set up successfully for ChatHub');
  }

  public sendMessage(senderId: number, receiverId: number, content: string): Promise<void> {
    if (!this.hubConnection) {
      console.error('Hub connection not established');
      return Promise.reject('Hub connection not established');
    }
    
    if (this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      console.error('Hub is not connected. Current state:', this.hubConnection.state);
      return Promise.reject('Hub is not connected');
    }

    console.log('Sending message via hub SendMessage method:', { senderId, receiverId, content });
    
    // Use the exact method signature from ChatHub.cs: SendMessage(int senderId, int receiverId, string content)
    return this.hubConnection.invoke('SendMessage', senderId, receiverId, content)
      .then(() => {
        console.log('Message sent successfully via SendMessage');
      })
      .catch(err => {
        console.error('SendMessage failed:', err);
        throw err;
      });
  }

  public fetchChatHistory(senderId: number, receiverId: number): void {
    this.http.get<IChatMessage[]>(`https://localhost:7158/api/Chat/history/${senderId}/${receiverId}`)
      .subscribe({
        next: (data: IChatMessage[]) => {
          // Filter and sort messages for this conversation
          const filteredMessages = data.filter(msg => 
            (msg.senderId === senderId && msg.receiverId === receiverId) ||
            (msg.senderId === receiverId && msg.receiverId === senderId)
          ).sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
          
          this.messages$.next(filteredMessages);
          console.log('Loaded chat history:', filteredMessages);
        },
        error: (err: any) => {
          console.error('Fetch chat history error:', err);
          this.messages$.next([]);
        }
      });
  }

  public refreshAdmins(): void {
    this.loadAllAdmins();
  }

  // Public method to discover hub methods for debugging
  public discoverHubMethodsPublic(): void {
    this.discoverHubMethods();
  }

  // Public method to manually request online admins
  public requestOnlineAdminsPublic(): void {
    this.requestOnlineUsers();
  }

  public disconnect(): void {
    if (this.hubConnection) {
      console.log('Disconnecting from SignalR hub...');
      this.hubConnection.stop()
        .then(() => console.log('SignalR disconnected'))
        .catch(err => console.error('SignalR disconnect error:', err));
    }
  }

  public isConnected(): boolean {
    return this.hubConnection && this.hubConnection.state === signalR.HubConnectionState.Connected;
  }
}
