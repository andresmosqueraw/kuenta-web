import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Env } from '@/libs/Env';

// GET /api/products - Get all products for a restaurant
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId') || 'default-restaurant-id';
    const availableOnly = searchParams.get('availableOnly') === 'true';
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');

    console.log('📦 API Products: Starting to fetch products from Supabase...');
    console.log('📦 API Products: Parameters:', { restaurantId, availableOnly, categoryId, search });

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    console.log('📦 API Products: Supabase client created, building query...');

    // Build query - Simplified to avoid join issues
    let query = supabase
      .from('products')
      .select(`
        id,
        restaurant_id,
        name,
        price,
        image_url,
        category_id,
        available,
        description,
        category,
        created_at,
        updated_at
      `)
      .eq('restaurant_id', restaurantId);

    if (availableOnly) {
      query = query.eq('available', true);
    }

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    console.log('📦 API Products: Executing Supabase query...');
    const { data: products, error } = await query.order('name', { ascending: true });

    console.log('📦 API Products: Supabase query completed');
    console.log('📦 API Products: Error:', error);
    console.log('📦 API Products: Raw data count:', products?.length || 0);

    if (error) {
      console.error('📦 API Products: Supabase error:', error);
      throw new Error(`Supabase error: ${error.message}`);
    }

    // Filter by search term if provided
    let filteredProducts = products || [];
    if (search) {
      filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(search.toLowerCase())
        || product.description?.toLowerCase().includes(search.toLowerCase())
        || product.category?.toLowerCase().includes(search.toLowerCase()),
      );
    }

    // Transform data to match expected format
    const transformedProducts = filteredProducts.map(product => ({
      id: product.id,
      restaurantId: product.restaurant_id,
      name: product.name,
      price: Number(product.price),
      imageUrl: product.image_url,
      categoryId: product.category_id,
      available: product.available,
      description: product.description,
      category: product.category,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      categoryName: product.category,
    }));

    console.log('📦 API Products: Successfully returning products:', transformedProducts.length, 'products');
    return NextResponse.json({
      success: true,
      data: transformedProducts,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al cargar los productos',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

// POST /api/products - Create a new product
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { restaurantId, name, price, imageUrl, categoryId, description, available } = body;

    console.log('➕ API Products: Creating new product:', { restaurantId, name, price, imageUrl, categoryId, description, available });

    if (!name || !price || !restaurantId) {
      console.error('➕ API Products: Missing required fields');
      return NextResponse.json({
        success: false,
        message: 'Nombre, precio y restaurantId son requeridos',
      }, { status: 400 });
    }

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    console.log('➕ API Products: Supabase client created, inserting product...');

    const { data: newProduct, error } = await supabase
      .from('products')
      .insert({
        restaurant_id: restaurantId,
        name,
        price: price.toString(),
        image_url: imageUrl,
        category_id: categoryId || null,
        description,
        available: available !== false,
      })
      .select()
      .single();

    console.log('➕ API Products: Supabase insert completed');
    console.log('➕ API Products: Error:', error);
    console.log('➕ API Products: New product:', newProduct);

    if (error) {
      console.error('➕ API Products: Supabase error:', error);
      throw new Error(`Supabase error: ${error.message}`);
    }

    if (!newProduct) {
      return NextResponse.json({
        success: false,
        message: 'Error al crear el producto',
      }, { status: 500 });
    }

    console.log('➕ API Products: Successfully created product:', newProduct.id);
    return NextResponse.json({
      success: true,
      data: {
        id: newProduct.id,
        restaurantId: newProduct.restaurant_id,
        name: newProduct.name,
        price: Number(newProduct.price),
        imageUrl: newProduct.image_url,
        categoryId: newProduct.category_id,
        available: newProduct.available,
        description: newProduct.description,
        category: newProduct.category,
        createdAt: newProduct.created_at,
        updatedAt: newProduct.updated_at,
      },
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al crear el producto',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
