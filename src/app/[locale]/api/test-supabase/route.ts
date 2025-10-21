import { NextResponse } from 'next/server';
import { testSupabaseConnection } from '@/utils/SupabaseTest';

export async function GET() {
  try {
    console.log('🧪 Starting Supabase connection test...');

    const success = await testSupabaseConnection();

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Supabase connection test passed!',
        timestamp: new Date().toISOString(),
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Supabase connection test failed!',
        timestamp: new Date().toISOString(),
      }, { status: 500 });
    }
  } catch (error) {
    console.error('❌ API test error:', error);
    return NextResponse.json({
      success: false,
      message: 'Test API error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
