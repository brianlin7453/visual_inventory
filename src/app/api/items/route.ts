import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import type { CreateInventoryInput, ApiResponse, InventoryItem } from '@/types/inventory';

// GET /api/items - Get all items or search by barcode
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const barcode = searchParams.get('barcode');

    if (barcode) {
      const item = await prisma.inventory.findUnique({
        where: { barcode },
      });

      if (!item) {
        return NextResponse.json<ApiResponse>(
          { message: 'No item found with this barcode' },
          { status: 404 }
        );
      }

      return NextResponse.json<ApiResponse<InventoryItem>>({ data: item });
    }

    const items = await prisma.inventory.findMany({
      orderBy: { manufacturer: 'asc' },
    });

    return NextResponse.json<ApiResponse<InventoryItem[]>>({ data: items });
  } catch (error) {
    console.error('GET /api/items error:', error);
    return NextResponse.json<ApiResponse>(
      { error: 'Failed to fetch items' },
      { status: 500 }
    );
  }
}

// POST /api/items - Create a new item
export async function POST(request: NextRequest) {
  try {
    const body: CreateInventoryInput = await request.json();
    
    const { barcode, manufacturer, type, volume, price, location, description } = body;

    if (!barcode || !manufacturer || !type || !volume || !price || !location) {
      return NextResponse.json<ApiResponse>(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingItem = await prisma.inventory.findUnique({
      where: { barcode },
    });

    if (existingItem) {
      return NextResponse.json<ApiResponse>(
        { error: 'An item with this barcode already exists' },
        { status: 409 }
      );
    }

    const newItem = await prisma.inventory.create({
      data: {
        barcode,
        manufacturer,
        type,
        volume,
        price,
        location,
        description: description || null,
      },
    });

    return NextResponse.json<ApiResponse<InventoryItem>>(
      { message: 'Item created successfully', data: newItem },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/items error:', error);
    return NextResponse.json<ApiResponse>(
      { error: 'Failed to create item' },
      { status: 500 }
    );
  }
}
