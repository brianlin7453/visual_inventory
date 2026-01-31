import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import type { UpdateInventoryInput, ApiResponse, InventoryItem } from '@/types/inventory';

interface RouteParams {
  params: Promise<{ barcode: string }>;
}

// GET /api/items/[barcode] - Get a single item
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { barcode } = await params;

    const item = await prisma.inventory.findUnique({
      where: { barcode },
    });

    if (!item) {
      return NextResponse.json<ApiResponse>(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<InventoryItem>>({ data: item });
  } catch (error) {
    console.error('GET /api/items/[barcode] error:', error);
    return NextResponse.json<ApiResponse>(
      { error: 'Failed to fetch item' },
      { status: 500 }
    );
  }
}

// PUT /api/items/[barcode] - Update an item
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { barcode } = await params;
    const body: UpdateInventoryInput = await request.json();

    const existingItem = await prisma.inventory.findUnique({
      where: { barcode },
    });

    if (!existingItem) {
      return NextResponse.json<ApiResponse>(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    const updatedItem = await prisma.inventory.update({
      where: { barcode },
      data: {
        manufacturer: body.manufacturer ?? existingItem.manufacturer,
        type: body.type ?? existingItem.type,
        volume: body.volume ?? existingItem.volume,
        price: body.price ?? existingItem.price,
        location: body.location ?? existingItem.location,
        description: body.description ?? existingItem.description,
      },
    });

    return NextResponse.json<ApiResponse<InventoryItem>>({
      message: 'Item updated successfully',
      data: updatedItem,
    });
  } catch (error) {
    console.error('PUT /api/items/[barcode] error:', error);
    return NextResponse.json<ApiResponse>(
      { error: 'Failed to update item' },
      { status: 500 }
    );
  }
}

// DELETE /api/items/[barcode] - Delete an item
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { barcode } = await params;

    const existingItem = await prisma.inventory.findUnique({
      where: { barcode },
    });

    if (!existingItem) {
      return NextResponse.json<ApiResponse>(
        { error: 'Item not found' },
        { status: 404 }
      );
    }

    await prisma.inventory.delete({
      where: { barcode },
    });

    return NextResponse.json<ApiResponse>({
      message: 'Item deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/items/[barcode] error:', error);
    return NextResponse.json<ApiResponse>(
      { error: 'Failed to delete item' },
      { status: 500 }
    );
  }
}
