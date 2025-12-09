import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Env } from '@/libs/Env';
// GET /api/restaurants - Get all restaurants
export async function GET() {
  try {
    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    const { data: restaurants, error } = await supabase
      .from('restaurants')
      .select('*')
      .order('name', { ascending: false });
    if (error) {
      console.error('🏪 API Restaurants: Supabase error:', error);
      throw new Error(`Supabase error: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      data: restaurants || [],
    });
  } catch (error) {
    console.error('🏪 API Restaurants: Error fetching restaurants:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al cargar los restaurantes',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
