import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/Product';

export async function GET() {
  try {
    await dbConnect();
    
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
    
    return new Response(JSON.stringify({
      success: true,
      data: products,
      count: products.length
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    
    const body = await request.json();
    
    // 验证必需字段
    const { name, description, price, category, stock } = body;
    
    if (!name || !description || !price || !category) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Missing required fields'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      stock: stock ? Number(stock) : 0,
      image: body.image || ''
    });
    
    return new Response(JSON.stringify({
      success: true,
      data: product,
      message: 'Product created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error creating product:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to create product',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
  