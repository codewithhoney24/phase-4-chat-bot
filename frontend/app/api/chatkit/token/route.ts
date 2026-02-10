import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return NextResponse.json({ message: 'User ID is required' }, { status: 400 });
    }

    // In a real implementation, this would generate a ChatKit token
    // For now, we'll return a mock token
    const mockToken = `mock-token-${userId}-${Date.now()}`;

    return NextResponse.json({ token: mockToken });
  } catch (error) {
    console.error('Error generating ChatKit token:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}