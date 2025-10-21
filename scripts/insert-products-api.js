// Script para insertar productos reales usando la API de la aplicación web

const restaurantId = 'ff56941b-cd7b-4176-ad04-f3fcae59d66a';

// Productos reales del restaurante
const realProducts = [
  {
    name: 'SOPA GRANDE DE LLEVAR',
    price: 5500.00,
    imageUrl: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa grande para llevar',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'SOPA PEQUEÑA DE LLEVAR',
    price: 4500.00,
    imageUrl: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa pequeña para llevar',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'CACEROLA DE HUEVOS',
    price: 3000.00,
    imageUrl: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Cacerola de huevos',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'BOTELLA DE AGUA',
    price: 3000.00,
    imageUrl: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Botella de agua',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'SOBREBARRIGA ESPECIAL',
    price: 36000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Sobrebarriga especial',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'FRUTA DE LLEVAR',
    price: 4500.00,
    imageUrl: '/assets/images/products/fruta.jpg',
    available: true,
    description: 'Fruta para llevar',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'MOJARRA ESPECIAL',
    price: 34000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Mojarra especial',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'COCACOLA',
    price: 4000.00,
    imageUrl: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Coca-Cola',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'MENU EJECUTIVO PARA LLEVAR',
    price: 18000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Menú ejecutivo para llevar',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'LIMONADA NATURAL',
    price: 3000.00,
    imageUrl: '/assets/images/products/bebidas.jpg',
    available: true,
    description: 'Limonada natural',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'BANANO',
    price: 1000.00,
    imageUrl: '/assets/images/products/fruta.jpg',
    available: true,
    description: 'Banano',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'PORCION DE PROTEINA',
    price: 9000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Porción de proteína',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'PORCION DE TORTA',
    price: 4000.00,
    imageUrl: '/assets/images/products/postre.jpg',
    available: true,
    description: 'Porción de torta',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'CARNAVAL DE GELATINA',
    price: 4800.00,
    imageUrl: '/assets/images/products/postre.jpg',
    available: true,
    description: 'Carnaval de gelatina',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'HUEVO',
    price: 2000.00,
    imageUrl: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Huevo',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'PORCION DE FRANCESA',
    price: 4000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Porción de francesa',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'DESAYUNO LLEVAR',
    price: 16000.00,
    imageUrl: '/assets/images/products/desayuno.jpg',
    available: true,
    description: 'Desayuno para llevar',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'LOMO ESPECIAL',
    price: 36000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Lomo especial',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'MENU EJECUTIVO',
    price: 17000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Menú ejecutivo',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'CHURRASQUITO MESA',
    price: 25000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Churrasquito de mesa',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'COSTILLAS DE CERDO ESPECIAL',
    price: 34000.00,
    imageUrl: '/assets/images/products/plato.jpg',
    available: true,
    description: 'Costillas de cerdo especial',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
  {
    name: 'SOPA DE LA MESA',
    price: 4000.00,
    imageUrl: '/assets/images/products/sopa.jpg',
    available: true,
    description: 'Sopa de la mesa',
    categoryId: '70a4c7e5-9140-4563-ab24-c614b58308d4',
  },
];

async function insertProducts() {
  console.log('🚀 Insertando productos reales usando API...');
  console.log(`📦 Total de productos: ${realProducts.length}`);
  console.log(`🏪 Restaurante ID: ${restaurantId}`);

  try {
    // Insertar productos uno por uno usando la API
    for (let i = 0; i < realProducts.length; i++) {
      const product = realProducts[i];
      console.log(`📦 Insertando producto ${i + 1}/${realProducts.length}: ${product.name}`);

      const response = await fetch('http://localhost:3000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...product,
          restaurantId,
        }),
      });

      if (!response.ok) {
        console.error(`❌ Error insertando ${product.name}:`, response.status, response.statusText);
        continue;
      }

      const result = await response.json();
      if (result.success) {
        console.log(`✅ ${product.name} insertado exitosamente`);
      } else {
        console.error(`❌ Error insertando ${product.name}:`, result.message);
      }
    }

    console.log('🎉 ¡Proceso completado!');
    console.log('🔍 Verificando productos insertados...');

    // Verificar productos insertados
    const verifyResponse = await fetch(`http://localhost:3000/api/products?restaurantId=${restaurantId}`);
    const verifyResult = await verifyResponse.json();

    if (verifyResult.success) {
      console.log(`📦 Productos en el restaurante: ${verifyResult.data.length}`);
      console.log('🎉 ¡Productos reales agregados exitosamente!');
    }
  } catch (error) {
    console.error('💥 Error general:', error);
  }
}

insertProducts();
