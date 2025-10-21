const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variables de entorno de Supabase no encontradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkSchema() {
  console.log('🔍 Verificando esquema de la tabla sales...');

  try {
    // Intentar insertar un registro de prueba
    const testData = {
      restaurant_id: '6329b40e-d58d-4584-af26-589b8c4bc6af',
      receipt_number: `TEST-SCHEMA-${Date.now()}`,
      table_id: 'test_table_1',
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
    };

    console.log('🧪 Datos de prueba:', testData);

    const { data, error } = await supabase
      .from('sales')
      .insert([testData])
      .select()
      .single();

    if (error) {
      console.error('❌ Error al insertar registro de prueba:', error);
      console.error('❌ Código de error:', error.code);
      console.error('❌ Mensaje:', error.message);
      console.error('❌ Detalles:', error.details);
      console.error('❌ Hint:', error.hint);
    } else {
      console.log('✅ Registro de prueba insertado exitosamente:', data);

      // Limpiar el registro de prueba
      const { error: deleteError } = await supabase
        .from('sales')
        .delete()
        .eq('id', data.id);

      if (deleteError) {
        console.log('⚠️ No se pudo eliminar el registro de prueba:', deleteError);
      } else {
        console.log('🧹 Registro de prueba eliminado');
      }
    }
  } catch (err) {
    console.error('❌ Error general:', err);
  }
}

checkSchema();
