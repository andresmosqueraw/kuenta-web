import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { Env } from '@/libs/Env';

// PUT /api/products/[id] - Update a product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, price, imageUrl, categoryId, description, available } = body;

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    const { data: updatedProduct, error } = await supabase
      .from('products')
      .update({
        name,
        price: price?.toString(),
        image_url: imageUrl,
        category_id: categoryId || null,
        description,
        available,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase error: ${error.message}`);
    }

    if (!updatedProduct) {
      return NextResponse.json({
        success: false,
        message: 'Producto no encontrado',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        id: updatedProduct.id,
        restaurantId: updatedProduct.restaurant_id,
        name: updatedProduct.name,
        price: Number(updatedProduct.price),
        imageUrl: updatedProduct.image_url,
        categoryId: updatedProduct.category_id,
        available: updatedProduct.available,
        description: updatedProduct.description,
        category: updatedProduct.category,
        createdAt: updatedProduct.created_at,
        updatedAt: updatedProduct.updated_at,
      },
    });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al actualizar el producto',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}

// DELETE /api/products/[id] - Delete a product
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Use Supabase REST API instead of direct database connection
    const supabase = createClient(
      Env.SUPABASE_URL,
      Env.SUPABASE_ANON_KEY,
    );

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Supabase error: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Producto eliminado exitosamente',
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({
      success: false,
      message: 'Error al eliminar el producto',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
}
