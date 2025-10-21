import { categoriesSchema, productsSchema, restaurantsSchema, tablesSchema } from '@/models/Schema';
import { createSupabaseConnection } from './SupabaseConnection';
// eq import removed as it's not used

// Test Supabase connection and basic operations
export async function testSupabaseConnection() {
  try {
    console.log('🔍 Testing Supabase connection...');

    const db = createSupabaseConnection();

    // Test 1: Check if we can query the database
    console.log('📊 Testing database query...');
    await db.select().from(restaurantsSchema).limit(1);
    console.log('✅ Database connection successful');

    // Test 2: Try to insert a test restaurant
    console.log('🏪 Testing restaurant creation...');
    const testRestaurant = {
      name: 'Test Restaurant',
      address: 'Test Address',
      phone: '123-456-7890',
      email: 'test@restaurant.com',
    };

    const [insertedRestaurant] = await db.insert(restaurantsSchema)
      .values(testRestaurant)
      .returning();

    if (!insertedRestaurant) {
      throw new Error('Failed to create restaurant');
    }

    console.log('✅ Restaurant created:', insertedRestaurant.id);

    // Test 3: Create a test table
    console.log('🪑 Testing table creation...');
    const testTable = {
      restaurantId: insertedRestaurant.id,
      tableNumber: 'T1',
      capacity: 4,
      status: 'available',
      location: 'Main Hall',
    };

    const [insertedTable] = await db.insert(tablesSchema)
      .values(testTable)
      .returning();

    if (!insertedTable) {
      throw new Error('Failed to create table');
    }

    console.log('✅ Table created:', insertedTable.id);

    // Test 4: Create a test category
    console.log('📂 Testing category creation...');
    const testCategory = {
      name: 'Beverages',
      description: 'Drinks and beverages',
    };

    const [insertedCategory] = await db.insert(categoriesSchema)
      .values(testCategory)
      .returning();

    if (!insertedCategory) {
      throw new Error('Failed to create category');
    }

    console.log('✅ Category created:', insertedCategory.id);

    // Test 5: Create a test product
    console.log('🍕 Testing product creation...');
    const testProduct = {
      restaurantId: insertedRestaurant.id,
      name: 'Test Pizza',
      price: '15.99',
      categoryId: insertedCategory.id,
      available: true,
      description: 'A delicious test pizza',
    };

    const [insertedProduct] = await db.insert(productsSchema)
      .values(testProduct)
      .returning();

    if (!insertedProduct) {
      throw new Error('Failed to create product');
    }

    console.log('✅ Product created:', insertedProduct.id);

    // Test 6: Query the created data
    console.log('🔍 Testing data retrieval...');
    const restaurants = await db.select().from(restaurantsSchema);
    const tables = await db.select().from(tablesSchema);
    const categories = await db.select().from(categoriesSchema);
    const products = await db.select().from(productsSchema);

    console.log('📊 Data summary:');
    console.log(`- Restaurants: ${restaurants.length}`);
    console.log(`- Tables: ${tables.length}`);
    console.log(`- Categories: ${categories.length}`);
    console.log(`- Products: ${products.length}`);

    console.log('🎉 All Supabase tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Supabase connection test failed:', error);
    return false;
  }
}

// Function is already exported above
