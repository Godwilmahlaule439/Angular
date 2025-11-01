import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserDataService } from '../API-Services/user-data.service';
import { UserService } from '../API-Services/user.service';
// import { ChatMockService } from '../API-Services/chat-mock.service';
import { ChatService } from '../API-Services/chat.service'; // Use this for real implementation
import { IChatUser } from '../Interfaces/IChatUser';
import { IChatMessage } from '../Interfaces/IChatMessage';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit, OnDestroy {
  allAdmins: IChatUser[] = [];
  onlineAdmins: IChatUser[] = [];
  filteredMessages: IChatMessage[] = [];
  selectedAdmin: IChatUser | null = null;
  newMessage: string = '';
  currentUser: IChatUser | null = null;
  isConnected = false;
  
  private destroy$ = new Subject<void>();

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  constructor(
    private userDataService: UserDataService,
    private userService: UserService,
    private chatService: ChatService // Change to ChatService for real implementation
  ) {}

  ngOnInit(): void {
    console.log('ChatComponent initializing...');
    
    // Check session storage directly for debugging
    console.log('Session storage userData:', sessionStorage.getItem('userData'));
    console.log('Session storage currentUserLoggedIn:', sessionStorage.getItem('currentUserLoggedIn'));
    
    this.initializeCurrentUser();
    this.setupSubscriptions();
    this.connectToChat();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Disconnect from chat service
    if (this.chatService.isConnected()) {
      this.chatService.disconnect();
    }
  }

  private initializeCurrentUser(): void {
    let userData = this.userDataService.getCurrentUserData();
    
    // Debug: Log what we get from the service
    console.log('Raw userData from service:', userData);
    
    if (!userData) {
      console.warn('No userData found in session storage, using mock data for testing');
      // For testing purposes, create mock user data
      userData = {
        userId: 999,
        firstName: 'Test',
        surname: 'Admin',
        email: 'test.admin@runforrangers.com'
      };
    }

    // Ensure we have the required fields
    if (!userData.userId || !userData.firstName || !userData.surname) {
      console.error('currentUser is missing required fields!', userData);
      
      // Create fallback user data
      this.currentUser = {
        userId: userData.userId || 999,
        firstName: userData.firstName || 'Unknown',
        surname: userData.surname || 'User'
      };
    } else {
      this.currentUser = {
        userId: userData.userId,
        firstName: userData.firstName,
        surname: userData.surname,
      };
    }

    console.log('Initialized currentUser:', this.currentUser);
  }

  private setupSubscriptions(): void {
    // Subscribe to all admins updates
    this.chatService.allAdmins$
      .pipe(takeUntil(this.destroy$))
      .subscribe(admins => {
        // Filter out current user from admin list
        this.allAdmins = admins.filter(
          admin => admin.userId !== this.currentUser?.userId
        );
      });

    // Subscribe to online admins updates
    this.chatService.onlineAdmins$
      .pipe(takeUntil(this.destroy$))
      .subscribe(onlineAdmins => {
        this.onlineAdmins = onlineAdmins.filter(
          admin => admin.userId !== this.currentUser?.userId
        );
      });

    // Subscribe to messages updates
    this.chatService.messages$
      .pipe(takeUntil(this.destroy$))
      .subscribe(messages => {
        if (this.selectedAdmin) {
          // Filter messages for the selected conversation
          this.filteredMessages = messages.filter(msg => 
            (msg.senderId === this.currentUser?.userId && msg.receiverId === this.selectedAdmin?.userId) ||
            (msg.senderId === this.selectedAdmin?.userId && msg.receiverId === this.currentUser?.userId)
          );
          
          // Sort messages by date
          this.filteredMessages.sort((a, b) => 
            new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime()
          );
          
          setTimeout(() => this.scrollToBottom(), 100);
        }
      });
  }

  private connectToChat(): void {
    if (!this.currentUser || !this.currentUser.userId) {
      console.error('Cannot connect to chat: currentUser is invalid', this.currentUser);
      
      // Try to reinitialize the user
      this.initializeCurrentUser();
      
      if (!this.currentUser || !this.currentUser.userId) {
        console.error('Still cannot initialize currentUser, chat functionality unavailable');
        return;
      }
    }

    console.log('Connecting to chat with user:', this.currentUser);

    // Start SignalR connection
    this.chatService.startConnection(this.currentUser)
      .then(() => {
        this.isConnected = true;
        console.log('Chat connected successfully');
        
        // Fetch all admins after connection
        this.chatService.refreshAdmins();
      })
      .catch((error: any) => {
        console.error('Failed to connect to chat:', error);
        this.isConnected = false;
      });
  }

  selectAdmin(admin: IChatUser): void {
    this.selectedAdmin = admin;
    
    if (!this.currentUser) return;
    
    // Clear current messages and load chat history
    this.filteredMessages = [];
    this.chatService.fetchChatHistory(this.currentUser.userId, admin.userId);
    
    setTimeout(() => this.scrollToBottom(), 100);
  }

  isOnline(admin: IChatUser): boolean {
    return this.onlineAdmins.some(a => a.userId === admin.userId);
  }

  sendMessage(): void {
    if (!this.newMessage.trim() || !this.selectedAdmin || !this.currentUser) {
      console.warn('Cannot send message - missing data:', {
        hasMessage: !!this.newMessage.trim(),
        hasSelectedAdmin: !!this.selectedAdmin,
        hasCurrentUser: !!this.currentUser
      });
      return;
    }

    console.log('Attempting to send message:', {
      from: this.currentUser.userId,
      to: this.selectedAdmin.userId,
      message: this.newMessage.trim(),
      connectionStatus: this.isConnected
    });

    // Send message via SignalR
    this.chatService.sendMessage(
      this.currentUser.userId,
      this.selectedAdmin.userId,
      this.newMessage.trim()
    ).then(() => {
      console.log('Message sent successfully to admin:', this.selectedAdmin?.firstName);
    }).catch(error => {
      console.error('Failed to send message:', error);
      
      // Show user-friendly error
      alert(`Failed to send message: ${error.message || error}`);
    });

    // Clear the input
    this.newMessage = '';
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop =
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  // Helper method to format message time
  formatMessageTime(sentAt: string | Date): string {
    const date = new Date(sentAt);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // Helper method to check if message is from current user
  isMyMessage(message: IChatMessage): boolean {
    return message.senderId === this.currentUser?.userId;
  }

  // Helper method to get connection status
  getConnectionStatus(): string {
    return this.isConnected ? 'Connected' : 'Disconnected';
  }

  // Method to retry connection if needed
  retryConnection(): void {
    if (!this.isConnected && this.currentUser) {
      this.connectToChat();
    }
  }

  // Refresh admin list from API
  refreshAdminList(): void {
    console.log('Refreshing admin list...');
    this.chatService.refreshAdmins();
  }

  // Test connection and refresh online users
  testConnection(): void {
    console.log('Testing connection...');
    console.log('Connection state:', this.chatService.isConnected());
    
    if (this.chatService.isConnected() && this.currentUser) {
      // Try to reconnect to refresh online status
      this.chatService.disconnect();
      
      setTimeout(() => {
        this.connectToChat();
      }, 1000);
    } else {
      console.log('Connection not ready or current user missing');
    }
  }

  // Send a test message to verify the connection works
  sendTestMessage(): void {
    if (!this.selectedAdmin || !this.currentUser || !this.isConnected) {
      alert('Please select an admin first and ensure you are connected');
      return;
    }

    console.log('Sending test message...');
    console.log('Current user details:', this.currentUser);
    console.log('Selected admin details:', this.selectedAdmin);
    console.log('Note: User must have RoleId 3 or 4 according to ChatHub.cs');
    
    this.chatService.sendMessage(
      this.currentUser.userId,
      this.selectedAdmin.userId,
      'Test message from chat system - ' + new Date().toLocaleTimeString()
    ).then(() => {
      console.log('Test message sent successfully!');
      alert('Test message sent successfully!');
    }).catch(error => {
      console.error('Test message failed:', error);
      console.log('Possible reasons for failure:');
      console.log('1. Current user does not have RoleId 3 or 4');
      console.log('2. Selected admin does not have RoleId 3 or 4');
      console.log('3. User IDs do not exist in database');
      alert(`Test message failed: ${error.message || error}`);
    });
  }

  // Discover available hub methods for debugging
  discoverHubMethods(): void {
    console.log('Discovering available SignalR hub methods...');
    this.chatService.discoverHubMethodsPublic();
  }

  // Manually request online admins
  requestOnlineAdmins(): void {
    console.log('Manually requesting online admins...');
    this.chatService.requestOnlineAdminsPublic();
  }

  // Helper method for testing - manually set user data
  setTestUserData(): void {
    const testUser = {
      userId: 999,
      firstName: 'Test',
      surname: 'Admin',
      email: 'test.admin@example.com'
    };
    
    // Store in session storage
    sessionStorage.setItem('userData', JSON.stringify(testUser));
    
    // Reinitialize
    this.initializeCurrentUser();
    
    // Reconnect
    if (!this.isConnected) {
      this.connectToChat();
    }
    
    console.log('Test user data set:', testUser);
  }

  // Get current user display name
  getCurrentUserDisplayName(): string {
    return this.currentUser ? `${this.currentUser.firstName} ${this.currentUser.surname}` : 'Unknown User';
  }
}
