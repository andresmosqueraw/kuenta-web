const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Usar service role key para migraciones

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables de entorno de Supabase no encontradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('🔄 Aplicando migración en Supabase...');

  try {
    // Paso 1: Eliminar la restricción de clave foránea
    console.log('🔧 Paso 1: Eliminando restricción de clave foránea...');
    const { error: dropConstraintError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE "sales" DROP CONSTRAINT IF EXISTS "sales_table_id_tables_id_fk";',
    });

    if (dropConstraintError) {
      console.log('⚠️ Error al eliminar restricción (puede que no exista):', dropConstraintError.message);
    } else {
      console.log('✅ Restricción eliminada exitosamente');
    }

    // Paso 2: Cambiar el tipo de columna
    console.log('🔧 Paso 2: Cambiando tipo de columna table_id...');
    const { error: alterColumnError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE "sales" ALTER COLUMN "table_id" SET DATA TYPE varchar(100);',
    });

    if (alterColumnError) {
      console.error('❌ Error al cambiar tipo de columna:', alterColumnError);
      throw alterColumnError;
    }

    console.log('✅ Tipo de columna cambiado exitosamente');

    // Paso 3: Verificar el cambio
    console.log('🔍 Paso 3: Verificando el cambio...');
    const { data: testData, error: testError } = await supabase
      .from('sales')
      .insert([{
        restaurant_id: '6329b40e-d58d-4584-af26-589b8c4bc6af',
        receipt_number: `MIGRATION-TEST-${Date.now()}`,
        table_id: 'test_migration_success',
        customer_name: null,
        customer_phone: null,
        sale_type: 'MESA',
        payment_method: 'EFECTIVO',
        subtotal: 1000,
        tax_amount: 0,
        discount_amount: 0,
        total_amount: 1000,
        cash_received: 1000,
        change_given: 0,
        status: 'completed',
        notes: null,
      }])
      .select()
      .single();

    if (testError) {
      console.error('❌ Error al verificar migración:', testError);
      throw testError;
    }

    console.log('✅ Migración verificada exitosamente:', testData);

    // Limpiar el registro de prueba
    const { error: deleteError } = await supabase
      .from('sales')
      .delete()
      .eq('id', testData.id);

    if (deleteError) {
      console.log('⚠️ No se pudo eliminar el registro de prueba:', deleteError);
    } else {
      console.log('🧹 Registro de prueba eliminado');
    }

    console.log('🎉 ¡Migración aplicada exitosamente en Supabase!');
  } catch (error) {
    console.error('❌ Error al aplicar migración:', error);
    process.exit(1);
  }
}

applyMigration();
