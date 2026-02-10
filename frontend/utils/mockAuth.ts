// Mock API service for development
// This simulates backend API responses when the actual backend is not available

// Simple in-memory storage for users (in a real app, this would be a database)
let mockUsers: Array<{
  id: string;
  name: string;
  email: string;
  password: string; // In a real app, this would be hashed
}> = [];

// Utility function to generate a simple token
function generateMockToken(userId: string): string {
  const payload = {
    sub: userId,
    name: mockUsers.find(u => u.id === userId)?.name || 'Unknown User',
    email: mockUsers.find(u => u.id === userId)?.email || 'unknown@example.com',
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24) // Expires in 24 hours
  };
  
  // Create a simple JWT-like token (not cryptographically secure, just for development)
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.`;
}

// Mock register function
export async function mockRegister(userData: { name: string; email: string; password: string }) {
  // Check if user already exists
  const existingUser = mockUsers.find(user => user.email === userData.email);
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Create new user
  const newUser = {
    ...userData,
    id: `user_${Date.now()}`, // Simple ID generation
  };

  mockUsers.push(newUser);

  // Generate a mock token
  const token = generateMockToken(newUser.id);

  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    access_token: token,
    token_type: 'bearer'
  };
}

// Mock login function
export async function mockLogin(credentials: { username: string; password: string }) {
  // Find user by email
  const user = mockUsers.find(u => u.email === credentials.username);
  
  if (!user || user.password !== credentials.password) {
    // For development purposes, allow any credentials to work if user doesn't exist
    // This creates a temporary user for the session
    console.log('User not found, creating temporary user for development');
    
    // Create a temporary user
    const tempUser = {
      id: `temp_user_${Date.now()}`,
      name: credentials.username,
      email: credentials.username,
      password: credentials.password
    };
    
    mockUsers.push(tempUser);
    
    // Generate a mock token
    const token = generateMockToken(tempUser.id);

    return {
      access_token: token,
      token_type: 'bearer'
    };
  }

  // Generate a mock token
  const token = generateMockToken(user.id);

  return {
    access_token: token,
    token_type: 'bearer'
  };
}

// Mock API endpoints for development
export const mockAuthService = {
  register: mockRegister,
  login: mockLogin,
};