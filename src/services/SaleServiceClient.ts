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
      throw error;
    }

    return data || [];
  }

  async getSaleById(saleId: string): Promise<SaleWithItems | null> {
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
      throw error;
    }

    return data;
  }

  async createSale(saleData: Omit<Sale, 'id' | 'created_at' | 'updated_at'>): Promise<Sale> {
    const { data, error } = await this.supabase
      .from('sales')
      .insert([saleData])
      .select()
      .single();

    if (error) {
      throw error;
    }

    return data;
  }

  async createSaleItems(saleItems: Omit<SaleItem, 'id' | 'created_at'>[]): Promise<SaleItem[]> {
    const { data, error } = await this.supabase
      .from('sale_items')
      .insert(saleItems)
      .select();

    if (error) {
      throw error;
    }

    return data || [];
  }
}

export const saleServiceClient = new SaleServiceClient();
