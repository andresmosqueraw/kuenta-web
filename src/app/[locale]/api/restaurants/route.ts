import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Env } from '@/libs/Env';

// GET /api/restaurants - Get all restaurants
export async function GET() {
  try {
    console.log('🏪 API Restaurants: Starting to fetch restaurants from Supabase...');

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    console.log('🏪 API Restaurants: Supabase client created, making query...');
    const { data: restaurants, error } = await supabase
      .from('restaurants')
      .select('*')
      .order('name', { ascending: false });

    console.log('🏪 API Restaurants: Supabase query completed');
    console.log('🏪 API Restaurants: Error:', error);
    console.log('🏪 API Restaurants: Data count:', restaurants?.length || 0);

    if (error) {
      console.error('🏪 API Restaurants: Supabase error:', error);
      throw new Error(`Supabase error: ${error.message}`);
    }

    console.log('🏪 API Restaurants: Successfully returning restaurants:', restaurants?.length || 0, 'restaurants');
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
