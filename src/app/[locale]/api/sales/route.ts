import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  console.log('🛒 [API Sales] Iniciando consulta de ventas...');

  try {
    const { searchParams } = new URL(request.url);
    const restaurantId = searchParams.get('restaurantId');

    if (!restaurantId) {
      console.log('❌ [API Sales] No se proporcionó restaurantId');
      return NextResponse.json({ error: 'restaurantId es requerido' }, { status: 400 });
    }

    console.log('🛒 [API Sales] Consultando ventas para restaurante:', restaurantId);

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
        },
      },
    );

    console.log('🛒 [API Sales] Cliente Supabase creado, ejecutando consulta...');

    const { data, error } = await supabase
      .from('sales')
      .select(`
        *,
        sale_items (
          id,
          sale_id,
          product_id,
          product_name,
          product_price,
          quantity,
          subtotal,
          notes,
          created_at
        )
      `)
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false });

    console.log('🛒 [API Sales] Consulta completada');
    console.log('🛒 [API Sales] Error:', error);
    console.log('🛒 [API Sales] Datos obtenidos:', data?.length || 0);

    if (error) {
      console.error('❌ [API Sales] Error en consulta:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    console.log('✅ [API Sales] Retornando ventas exitosamente:', data?.length || 0, 'ventas');
    return NextResponse.json(data || []);
  } catch (error) {
    console.error('❌ [API Sales] Error en GET /api/sales:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  console.log('🛒 [API Sales] Iniciando creación de venta...');

  try {
    const body = await request.json();
    console.log('🛒 [API Sales] Datos recibidos:', body);

    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
        },
      },
    );

    console.log('🛒 [API Sales] Cliente Supabase creado, creando venta...');

    const { data: saleData, error: saleError } = await supabase
      .from('sales')
      .insert([body.sale])
      .select()
      .single();

    if (saleError) {
      console.error('❌ [API Sales] Error al crear venta:', saleError);
      return NextResponse.json({ error: saleError.message }, { status: 500 });
    }

    console.log('✅ [API Sales] Venta creada:', saleData);

    // Crear items de venta si existen
    if (body.saleItems && body.saleItems.length > 0) {
      console.log('🛒 [API Sales] Creando items de venta:', body.saleItems.length);

      const saleItems = body.saleItems.map((item: any) => ({
        ...item,
        sale_id: saleData.id,
      }));

      const { data: itemsData, error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems)
        .select();

      if (itemsError) {
        console.error('❌ [API Sales] Error al crear items de venta:', itemsError);
        return NextResponse.json({ error: itemsError.message }, { status: 500 });
      }

      console.log('✅ [API Sales] Items de venta creados:', itemsData?.length || 0);
    }

    console.log('✅ [API Sales] Venta creada exitosamente');
    return NextResponse.json(saleData);
  } catch (error) {
    console.error('❌ [API Sales] Error en POST /api/sales:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
