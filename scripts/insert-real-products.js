const { createClient } = require('@supabase/supabase-js');

// Configuración de Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'your-anon-key';

const supabase = createClient(supabaseUrl, supabaseKey);

// ID del restaurante "Ana Gourmet"
const restaurantId = 'ff56941b-cd7b-4176-ad04-f3fcae59d66a';

// Productos reales del restaurante
const realProducts = [
  {
    name: 'SOPA GRANDE DE LLEVAR',
    price: 5500.00,
    image_url: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa grande para llevar',
  },
  {
    name: 'SOPA PEQUEÑA DE LLEVAR',
    price: 4500.00,
    image_url: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa pequeña para llevar',
  },
  {
    name: 'CACEROLA DE HUEVOS',
    price: 3000.00,
    image_url: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Cacerola de huevos',
  },
  {
    name: 'BOTELLA DE AGUA',
    price: 3000.00,
    image_url: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Botella de agua',
  },
  {
    name: 'SOBREBARRIGA ESPECIAL',
    price: 36000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Sobrebarriga especial',
  },
  {
    name: 'FRUTA DE LLEVAR',
    price: 4500.00,
    image_url: '/assets/images/products/fruta.jpg',
    available: true,
    description: 'Fruta para llevar',
  },
  {
    name: 'MOJARRA ESPECIAL',
    price: 34000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Mojarra especial',
  },
  {
    name: 'COCACOLA',
    price: 4000.00,
    image_url: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Coca-Cola',
  },
  {
    name: 'MENU EJECUTIVO PARA LLEVAR',
    price: 18000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Menú ejecutivo para llevar',
  },
  {
    name: 'LIMONADA NATURAL',
    price: 3000.00,
    image_url: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Limonada natural',
  },
  {
    name: 'BANANO',
    price: 1000.00,
    image_url: '/assets/images/products/fruta.jpg',
    available: true,
    description: 'Banano',
  },
  {
    name: 'PORCION DE PROTEINA',
    price: 9000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Porción de proteína',
  },
  {
    name: 'PORCION DE TORTA',
    price: 4000.00,
    image_url: '/assets/images/products/postre.jpg',
    available: true,
    description: 'Porción de torta',
  },
  {
    name: 'CARNAVAL DE GELATINA',
    price: 4800.00,
    image_url: '/assets/images/products/postre.jpg',
    available: true,
    description: 'Carnaval de gelatina',
  },
  {
    name: 'HUEVO',
    price: 2000.00,
    image_url: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Huevo',
  },
  {
    name: 'PORCION DE FRANCESA',
    price: 4000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Porción de francesa',
  },
  {
    name: 'DESAYUNO LLEVAR',
    price: 16000.00,
    image_url: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Desayuno para llevar',
  },
  {
    name: 'LOMO ESPECIAL',
    price: 36000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Lomo especial',
  },
  {
    name: 'MENU EJECUTIVO',
    price: 17000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Menú ejecutivo',
  },
  {
    name: 'CHURRASQUITO MESA',
    price: 25000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Churrasquito de mesa',
  },
  {
    name: 'COSTILLAS DE CERDO ESPECIAL',
    price: 34000.00,
    image_url: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Costillas de cerdo especial',
  },
  {
    name: 'SOPA DE LA MESA',
    price: 4000.00,
    image_url: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa de la mesa',
  },
];

async function insertProducts() {
  console.log('🚀 Insertando productos reales en Supabase...');
  console.log(`📦 Total de productos: ${realProducts.length}`);
  console.log(`🏪 Restaurante ID: ${restaurantId}`);

  try {
    // Primero, eliminar productos existentes del restaurante
    console.log('🗑️ Eliminando productos existentes...');
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('restaurant_id', restaurantId);

    if (deleteError) {
      console.error('❌ Error eliminando productos existentes:', deleteError);
      return;
    }

    console.log('✅ Productos existentes eliminados');

    // Insertar productos reales
    console.log('📦 Insertando productos reales...');
    const productsToInsert = realProducts.map(product => ({
      ...product,
      restaurant_id: restaurantId,
      category_id: '70a4c7e5-9140-4563-ab24-c614b58308d4', // ID de categoría "Platos"
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { data, error } = await supabase
      .from('products')
      .insert(productsToInsert)
      .select();

    if (error) {
      console.error('❌ Error insertando productos:', error);
      return;
    }

    console.log('✅ Productos insertados exitosamente');
    console.log(`📦 Productos insertados: ${data.length}`);
    console.log('🎉 ¡Productos reales agregados al restaurante Ana Gourmet!');
  } catch (error) {
    console.error('💥 Error general:', error);
  }
}

insertProducts();
