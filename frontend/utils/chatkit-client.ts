// Custom ChatKit client implementation since @openai/chatkit doesn't export createClient
// This is a mock implementation that simulates the expected functionality

interface ChatkitClientOptions {
  instanceLocator: string;
  tokenProvider: (userId: string) => Promise<string>;
}

interface ChatkitClient {
  connect: (userId: string) => Promise<any>;
  disconnect: () => void;
  sendMessage: (params: { roomId: string; text: string }) => Promise<any>;
  subscribeToRoom: (params: {
    roomId: string;
    hooks: {
      onMessage: (message: any) => void;
      onUserJoined: (user: any) => void;
      onUserLeft: (user: any) => void
    }
  }) => Promise<any>;
  getJoinableRooms: (userId: string) => Promise<any>;
  joinRoom: (roomId: string) => Promise<any>;
  leaveRoom: (roomId: string) => Promise<any>;
}

class MockChatkitClient implements ChatkitClient {
  private instanceLocator: string;
  private tokenProvider: (userId: string) => Promise<string>;

  constructor(options: ChatkitClientOptions) {
    this.instanceLocator = options.instanceLocator;
    this.tokenProvider = options.tokenProvider;
  }

  async connect(userId: string) {
    // Simulate connecting to Chatkit
    console.log(`Mock connection to Chatkit as user: ${userId}`);

    // Return a mock currentUser object
    return {
      id: userId,
      name: `User ${userId}`,
      avatarURL: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      customData: null,
      rooms: [],
      joinableRooms: [],
      subscribeToRoomMultipart: () => {},
      createRoom: () => Promise.resolve({}),
      joinRoom: () => Promise.resolve({}),
      leaveRoom: () => Promise.resolve({}),
      sendMessage: () => Promise.resolve({}),
      updateRoom: () => Promise.resolve({}),
      deleteRoom: () => Promise.resolve({}),
      addUserToRoom: () => Promise.resolve({}),
      removeUserFromRoom: () => Promise.resolve({}),
      createCursor: () => Promise.resolve({}),
      getCursor: () => Promise.resolve({}),
      setCursoredRoom: () => {},
    };
  }

  disconnect() {
    console.log('Mock disconnection from Chatkit');
  }

  async sendMessage(params: { roomId: string; text: string }) {
    console.log(`Mock sending message to room ${params.roomId}: ${params.text}`);
    return {
      id: `msg-${Date.now()}`,
      senderId: 'current-user',
      roomId: params.roomId,
      text: params.text,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachment: null,
      userIds: [],
    };
  }

  async subscribeToRoom(params: {
    roomId: string;
    hooks: {
      onMessage: (message: any) => void;
      onUserJoined: (user: any) => void;
      onUserLeft: (user: any) => void
    }
  }) {
    console.log(`Mock subscription to room: ${params.roomId}`);

    // Simulate some events after a delay
    setTimeout(() => {
      params.hooks.onMessage({
        id: `msg-${Date.now()}`,
        sender: { id: 'other-user', name: 'Other User' },
        text: 'Hello from mock room!',
        createdAt: new Date().toISOString(),
      });
    }, 2000);

    return {
      remove: () => console.log('Mock subscription removed'),
    };
  }

  async getJoinableRooms(userId: string) {
    console.log(`Mock getting joinable rooms for user: ${userId}`);
    return [];
  }

  async joinRoom(roomId: string) {
    console.log(`Mock joining room: ${roomId}`);
    return {};
  }

  async leaveRoom(roomId: string) {
    console.log(`Mock leaving room: ${roomId}`);
    return {};
  }
}

// Initialize ChatKit client
const chatkitClient = new MockChatkitClient({
  instanceLocator: process.env.NEXT_PUBLIC_CHATKIT_INSTANCE_LOCATOR || '',
  tokenProvider: async (userId: string) => {
    // In a real implementation, this would call your backend to get a token
    // For now, we'll simulate it
    const response = await fetch('/api/chatkit/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });

    const data = await response.json();
    return data.token;
  },
});

export default chatkitClient;