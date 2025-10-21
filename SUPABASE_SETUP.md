# Supabase Integration Setup

## ✅ Completed Tasks

### 1. Dependencies Installed
- `@supabase/supabase-js` - Supabase JavaScript client
- `@supabase/ssr` - Server-side rendering support
- `postgres` - PostgreSQL driver for Drizzle

### 2. Configuration Files Created
- **`src/libs/Env.ts`** - Updated with Supabase environment variables
- **`src/libs/Supabase.ts`** - Supabase client configuration
- **`src/utils/SupabaseConnection.ts`** - Drizzle connection to Supabase
- **`src/utils/SupabaseTest.ts`** - Connection testing utilities

### 3. Database Schema
- **`src/models/Schema.ts`** - Complete POS system schema with 7 tables:
  - `restaurants` - Restaurant information
  - `users` - User accounts and roles
  - `tables` - Dining tables and service points
  - `categories` - Product categories
  - `products` - Menu items and products
  - `sales` - Sales transactions
  - `sale_items` - Individual items in sales

### 4. Migrations Generated
- **`migrations/0001_damp_xavin.sql`** - Complete migration for all POS tables
- All foreign key relationships properly configured
- UUID primary keys with proper constraints

## 🔧 Environment Variables Required

Add these to your `.env.local` file:

```bash
# Supabase Configuration
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Public Supabase (for client-side)
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

## 🧪 Testing Connection

### Option 1: API Test Route
Visit: `http://localhost:3000/api/test-supabase`

### Option 2: Programmatic Test
```typescript
import { testSupabaseConnection } from '@/utils/SupabaseTest';

// Test the connection
const success = await testSupabaseConnection();
console.log('Connection test:', success ? '✅ Passed' : '❌ Failed');
```

## 📊 Database Schema Overview

### Core Tables
1. **restaurants** - Central entity for multi-restaurant support
2. **users** - Staff and admin accounts
3. **tables** - Dining tables and service points
4. **categories** - Product categorization
5. **products** - Menu items with pricing
6. **sales** - Transaction records
7. **sale_items** - Individual line items

### Key Features
- **Multi-restaurant support** - Each restaurant has its own data
- **UUID primary keys** - Better for distributed systems
- **Denormalized fields** - For performance (product_name, product_price in sale_items)
- **Flexible sales** - Support for dine-in, take-out, and delivery
- **Audit trails** - Created/updated timestamps on all entities

## 🚀 Next Steps

1. **Set up environment variables** with your Supabase credentials
2. **Run the migration** on your Supabase database
3. **Test the connection** using the provided API route
4. **Start building POS features** using the established schema

## 🔗 Integration Points

### Client-Side Usage
```typescript
import { supabase } from '@/libs/Supabase';

// Real-time subscriptions
const { data, error } = await supabase
  .from('sales')
  .select('*')
  .on('INSERT', (payload) => {
    console.log('New sale:', payload.new);
  })
  .subscribe();
```

### Server-Side Usage
```typescript
import { createSupabaseConnection } from '@/utils/SupabaseConnection';

const db = createSupabaseConnection();
const restaurants = await db.select().from(restaurantsSchema);
```

### Drizzle ORM Queries
```typescript
import { and, eq } from 'drizzle-orm';

// Get all products for a restaurant
const products = await db
  .select()
  .from(productsSchema)
  .where(eq(productsSchema.restaurantId, restaurantId));

// Get sales for a specific table
const sales = await db
  .select()
  .from(salesSchema)
  .where(and(
    eq(salesSchema.tableId, tableId),
    eq(salesSchema.status, 'completed')
  ));
```

## 📝 Notes

- The schema includes legacy fields for compatibility
- All monetary values use `numeric(10, 2)` for precision
- Foreign key relationships are properly configured
- The system supports both local development and Supabase production
