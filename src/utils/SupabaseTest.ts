import { categoriesSchema, productsSchema, restaurantsSchema, tablesSchema } from '@/models/Schema';
import { createSupabaseConnection } from './SupabaseConnection';
// eq import removed as it's not used

// Test Supabase connection and basic operations
export async function testSupabaseConnection() {
  try {
    const db = createSupabaseConnection();
    // Test 1: Check if we can query the database
    await db.select().from(restaurantsSchema).limit(1);

    // Test 2: Try to insert a test restaurant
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
    // Test 3: Create a test table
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

    // Test 4: Create a test category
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

    // Test 5: Create a test product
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

    // Test 6: Query the created data
    await db.select().from(restaurantsSchema);
    await db.select().from(tablesSchema);
    await db.select().from(categoriesSchema);
    await db.select().from(productsSchema);

    return true;
  } catch {
    return false;
  }
}

// Function is already exported above
