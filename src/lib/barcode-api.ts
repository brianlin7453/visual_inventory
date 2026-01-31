export interface BarcodeProduct {
  name: string;
  brand: string;
  description: string;
  imageUrl: string | null;
  category: string;
  volume: string | null;
  manufacturer: string | null;
  ingredients: string | null;
  source: 'upcitemdb' | 'openfoodfacts' | 'none';
}

interface UPCItemDBResponse {
  code: string;
  total: number;
  items: Array<{
    ean: string;
    title: string;
    description: string;
    brand: string;
    model: string;
    category: string;
    size: string;
    images: string[];
    offers: Array<{
      merchant: string;
      title: string;
    }>;
  }>;
}

interface OpenFoodFactsResponse {
  status: number;
  product?: {
    product_name: string;
    brands: string;
    image_url: string;
    image_front_url: string;
    categories: string;
    quantity: string;
    ingredients_text: string;
    generic_name: string;
  };
}

/**
 * Look up product by barcode using UPCitemdb (free tier: 100 requests/day)
 */
async function lookupUPCItemDB(barcode: string): Promise<BarcodeProduct | null> {
  try {
    const response = await fetch(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${barcode}`,
      {
        headers: {
          'Accept': 'application/json',
        },
      }
    );

    if (!response.ok) {
      console.log('UPCitemdb response not ok:', response.status);
      return null;
    }

    const data: UPCItemDBResponse = await response.json();

    if (data.code !== 'OK' || !data.items || data.items.length === 0) {
      return null;
    }

    const item = data.items[0];

    return {
      name: item.title || '',
      brand: item.brand || '',
      description: item.description || '',
      imageUrl: item.images && item.images.length > 0 ? item.images[0] : null,
      category: item.category || '',
      volume: item.size || null,
      manufacturer: item.brand || null,
      ingredients: null,
      source: 'upcitemdb',
    };
  } catch (error) {
    console.error('UPCitemdb lookup error:', error);
    return null;
  }
}

/**
 * Look up product by barcode using Open Food Facts (free, unlimited)
 */
async function lookupOpenFoodFacts(barcode: string): Promise<BarcodeProduct | null> {
  try {
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`,
      {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'FriendlySpirits/1.0',
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const data: OpenFoodFactsResponse = await response.json();

    if (data.status !== 1 || !data.product) {
      return null;
    }

    const product = data.product;

    return {
      name: product.product_name || product.generic_name || '',
      brand: product.brands || '',
      description: product.generic_name || '',
      imageUrl: product.image_front_url || product.image_url || null,
      category: product.categories || '',
      volume: product.quantity || null,
      manufacturer: product.brands || null,
      ingredients: product.ingredients_text || null,
      source: 'openfoodfacts',
    };
  } catch (error) {
    console.error('Open Food Facts lookup error:', error);
    return null;
  }
}

/**
 * Look up product by barcode - tries UPCitemdb first, then Open Food Facts
 */
export async function lookupBarcode(barcode: string): Promise<BarcodeProduct | null> {
  // Clean the barcode (remove any spaces or dashes)
  const cleanBarcode = barcode.replace(/[\s-]/g, '');

  // Try UPCitemdb first (better coverage for US products)
  let result = await lookupUPCItemDB(cleanBarcode);

  if (result && result.name) {
    return result;
  }

  // Fallback to Open Food Facts
  result = await lookupOpenFoodFacts(cleanBarcode);

  if (result && result.name) {
    return result;
  }

  // Return empty result if nothing found
  return {
    name: '',
    brand: '',
    description: '',
    imageUrl: null,
    category: '',
    volume: null,
    manufacturer: null,
    ingredients: null,
    source: 'none',
  };
}
