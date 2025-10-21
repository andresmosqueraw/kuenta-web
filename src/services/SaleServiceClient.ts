import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export type Sale = {
  id: string;
  restaurant_id: string;
  receipt_number: string;
  table_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  sale_type: string;
  payment_method: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  cash_received: number;
  change_given: number;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SaleItem = {
  id: string;
  sale_id: string;
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  notes: string | null;
  created_at: string;
};

export type SaleWithItems = {
  sale_items: SaleItem[];
} & Sale;

export class SaleServiceClient {
  private supabase = createClient(supabaseUrl, supabaseKey);

  async getSales(restaurantId: string): Promise<SaleWithItems[]> {
    console.log('🛒 [SaleService] Obteniendo ventas para restaurante:', restaurantId);

    try {
      const { data, error } = await this.supabase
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

      if (error) {
        console.error('❌ [SaleService] Error al obtener ventas:', error);
        throw error;
      }

      console.log('✅ [SaleService] Ventas obtenidas:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('❌ [SaleService] Error en getSales:', error);
      throw error;
    }
  }

  async getSaleById(saleId: string): Promise<SaleWithItems | null> {
    console.log('🛒 [SaleService] Obteniendo venta por ID:', saleId);

    try {
      const { data, error } = await this.supabase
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
        .eq('id', saleId)
        .single();

      if (error) {
        console.error('❌ [SaleService] Error al obtener venta:', error);
        throw error;
      }

      console.log('✅ [SaleService] Venta obtenida:', data);
      return data;
    } catch (error) {
      console.error('❌ [SaleService] Error en getSaleById:', error);
      throw error;
    }
  }

  async createSale(saleData: Omit<Sale, 'id' | 'created_at' | 'updated_at'>): Promise<Sale> {
    console.log('🛒 [SaleService] ===== INICIANDO CREACIÓN DE VENTA =====');
    console.log('🛒 [SaleService] Datos de venta recibidos:', {
      ...saleData,
      table_id_type: typeof saleData.table_id,
      table_id_value: saleData.table_id,
      table_id_length: saleData.table_id?.length,
    });

    try {
      console.log('🔄 [SaleService] Preparando consulta a Supabase...');
      console.log('🔄 [SaleService] Tabla: sales');
      console.log('🔄 [SaleService] Operación: INSERT');
      console.log('🔄 [SaleService] Datos a insertar:', JSON.stringify(saleData, null, 2));

      const { data, error } = await this.supabase
        .from('sales')
        .insert([saleData])
        .select()
        .single();

      console.log('📡 [SaleService] Respuesta de Supabase recibida');
      console.log('📡 [SaleService] Data:', data);
      console.log('📡 [SaleService] Error:', error);

      if (error) {
        console.error('❌ [SaleService] ===== ERROR AL CREAR VENTA =====');
        console.error('❌ [SaleService] Error completo:', error);
        console.error('❌ [SaleService] Error code:', error.code);
        console.error('❌ [SaleService] Error message:', error.message);
        console.error('❌ [SaleService] Error details:', error.details);
        console.error('❌ [SaleService] Error hint:', error.hint);
        console.error('❌ [SaleService] Datos que causaron el error:', saleData);
        throw error;
      }

      console.log('✅ [SaleService] ===== VENTA CREADA EXITOSAMENTE =====');
      console.log('✅ [SaleService] Venta creada:', {
        id: data.id,
        receipt_number: data.receipt_number,
        table_id: data.table_id,
        total_amount: data.total_amount,
        status: data.status,
      });
      return data;
    } catch (error: any) {
      console.error('❌ [SaleService] ===== ERROR EN createSale =====');
      console.error('❌ [SaleService] Error completo:', error);
      console.error('❌ [SaleService] Stack trace:', error?.stack);
      throw error;
    }
  }

  async createSaleItems(saleItems: Omit<SaleItem, 'id' | 'created_at'>[]): Promise<SaleItem[]> {
    console.log('🛒 [SaleService] Creando items de venta:', saleItems.length);

    try {
      const { data, error } = await this.supabase
        .from('sale_items')
        .insert(saleItems)
        .select();

      if (error) {
        console.error('❌ [SaleService] Error al crear items de venta:', error);
        throw error;
      }

      console.log('✅ [SaleService] Items de venta creados:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('❌ [SaleService] Error en createSaleItems:', error);
      throw error;
    }
  }
}

export const saleServiceClient = new SaleServiceClient();
