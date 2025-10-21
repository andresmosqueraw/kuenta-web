import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Env } from '@/libs/Env';

// GET /api/categories - Get all categories
export async function GET() {
  try {
    console.log('📂 API Categories: Starting to fetch categories from Supabase...');

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    console.log('📂 API Categories: Supabase client created, making query...');
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    console.log('📂 API Categories: Supabase query completed');
    console.log('📂 API Categories: Error:', error);
    console.log('📂 API Categories: Data count:', categories?.length || 0);

    if (error) {
      console.error('📂 API Categories: Supabase error:', error);
      throw new Error(`Supabase error: ${error.message}`);
    }

    console.log('📂 API Categories: Successfully returning categories:', categories?.length || 0, 'categories');
    return NextResponse.json({
      success: true,
      data: categories || [],
    });
  } catch (error) {
    console.error('📂 API Categories: Error fetching categories:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al cargar las categorías',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
