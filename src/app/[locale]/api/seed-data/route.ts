import { NextResponse } from 'next/server';
import { categoriesSchema, productsSchema, restaurantsSchema, tablesSchema } from '@/models/Schema';
import { createSupabaseConnection } from '@/utils/SupabaseConnection';

export async function POST() {
  try {
    console.log('🌱 Starting data seeding...');

    const db = createSupabaseConnection();

    // Create a default restaurant
    console.log('🏪 Creating default restaurant...');
    const [restaurant] = await db
      .insert(restaurantsSchema)
      .values({
        name: 'Restaurante Demo',
        address: 'Calle Principal 123, Ciudad',
        phone: '+57 300 123 4567',
        email: 'demo@restaurante.com',
      })
      .returning();

    if (!restaurant) {
      throw new Error('Failed to create restaurant');
    }

    console.log('✅ Restaurant created:', restaurant.id);

    // Create categories
    console.log('📂 Creating categories...');
    const categories = [
      { name: 'Bebidas', description: 'Bebidas frías y calientes' },
      { name: 'Desayunos', description: 'Desayunos y almuerzos' },
      { name: 'Platos Principales', description: 'Platos principales del menú' },
      { name: 'Postres', description: 'Postres y dulces' },
      { name: 'Aperitivos', description: 'Aperitivos y entradas' },
    ];

    const createdCategories = await db
      .insert(categoriesSchema)
      .values(categories)
      .returning();

    if (!createdCategories || createdCategories.length === 0) {
      throw new Error('Failed to create categories');
    }

    console.log('✅ Categories created:', createdCategories.length);

    // Create tables
    console.log('🪑 Creating tables...');
    const tables = [
      { restaurantId: restaurant.id, tableNumber: 'Mesa 1', capacity: 4, status: 'available', location: 'Salón Principal' },
      { restaurantId: restaurant.id, tableNumber: 'Mesa 2', capacity: 2, status: 'available', location: 'Salón Principal' },
      { restaurantId: restaurant.id, tableNumber: 'Mesa 3', capacity: 6, status: 'available', location: 'Terraza' },
      { restaurantId: restaurant.id, tableNumber: 'Mesa 4', capacity: 4, status: 'available', location: 'Terraza' },
      { restaurantId: restaurant.id, tableNumber: 'Mesa 5', capacity: 8, status: 'available', location: 'Salón VIP' },
      { restaurantId: restaurant.id, tableNumber: 'Domicilio 1', capacity: 1, status: 'available', location: 'Delivery' },
      { restaurantId: restaurant.id, tableNumber: 'Domicilio 2', capacity: 1, status: 'available', location: 'Delivery' },
      { restaurantId: restaurant.id, tableNumber: 'Domicilio 3', capacity: 1, status: 'available', location: 'Delivery' },
    ];

    const createdTables = await db
      .insert(tablesSchema)
      .values(tables)
      .returning();

    if (!createdTables || createdTables.length === 0) {
      throw new Error('Failed to create tables');
    }

    console.log('✅ Tables created:', createdTables.length);

    // Create products
    console.log('🍕 Creating products...');
    const products = [
      // Bebidas
      {
        restaurantId: restaurant.id,
        name: 'Café Americano',
        price: '3500',
        categoryId: createdCategories[0]!.id,
        available: true,
        description: 'Café negro americano',
        imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Jugo de Naranja',
        price: '4500',
        categoryId: createdCategories[0]!.id,
        available: true,
        description: 'Jugo natural de naranja',
        imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Coca Cola',
        price: '3000',
        categoryId: createdCategories[0]!.id,
        available: true,
        description: 'Gaseosa Coca Cola 350ml',
        imageUrl: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=300&h=200&fit=crop',
      },

      // Desayunos
      {
        restaurantId: restaurant.id,
        name: 'Huevos Revueltos',
        price: '12000',
        categoryId: createdCategories[1]!.id,
        available: true,
        description: 'Huevos revueltos con tostadas',
        imageUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Pancakes',
        price: '15000',
        categoryId: createdCategories[1]!.id,
        available: true,
        description: 'Pancakes con miel y frutas',
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
      },

      // Platos Principales
      {
        restaurantId: restaurant.id,
        name: 'Pasta Carbonara',
        price: '25000',
        categoryId: createdCategories[2]!.id,
        available: true,
        description: 'Pasta con salsa carbonara y panceta',
        imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Pollo a la Plancha',
        price: '22000',
        categoryId: createdCategories[2]!.id,
        available: true,
        description: 'Pechuga de pollo a la plancha con vegetales',
        imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Salmon Grillado',
        price: '35000',
        categoryId: createdCategories[2]!.id,
        available: true,
        description: 'Salmón fresco grillado con arroz',
        imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=300&h=200&fit=crop',
      },

      // Postres
      {
        restaurantId: restaurant.id,
        name: 'Tiramisu',
        price: '12000',
        categoryId: createdCategories[3]!.id,
        available: true,
        description: 'Postre italiano de café y mascarpone',
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Brownie con Helado',
        price: '10000',
        categoryId: createdCategories[3]!.id,
        available: true,
        description: 'Brownie de chocolate con helado de vainilla',
        imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300&h=200&fit=crop',
      },

      // Aperitivos
      {
        restaurantId: restaurant.id,
        name: 'Nachos con Queso',
        price: '15000',
        categoryId: createdCategories[4]!.id,
        available: true,
        description: 'Nachos con queso fundido y jalapeños',
        imageUrl: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300&h=200&fit=crop',
      },
      {
        restaurantId: restaurant.id,
        name: 'Alitas de Pollo',
        price: '18000',
        categoryId: createdCategories[4]!.id,
        available: true,
        description: 'Alitas de pollo con salsa BBQ',
        imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=300&h=200&fit=crop',
      },
    ];

    const createdProducts = await db
      .insert(productsSchema)
      .values(products)
      .returning();

    if (!createdProducts || createdProducts.length === 0) {
      throw new Error('Failed to create products');
    }

    console.log('✅ Products created:', createdProducts.length);

    return NextResponse.json({
      success: true,
      message: 'Data seeded successfully!',
      data: {
        restaurant: restaurant.id,
        categories: createdCategories.length,
        tables: createdTables.length,
        products: createdProducts.length,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ Seeding error:', error);
    return NextResponse.json({
      success: false,
      message: 'Error seeding data',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
