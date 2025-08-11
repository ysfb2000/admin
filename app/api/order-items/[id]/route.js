import dbConnect from '../../../../lib/mongodb';
import OrderItem from '../../../../models/OrderItem';
import Order from '../../../../models/Order';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    
    const orderItem = await OrderItem.findById(id)
      .populate('orderId', 'orderNumber')
      .populate('productId', 'name description price');
    
    if (!orderItem) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order item not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: true,
      data: orderItem
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching order item details:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch order item details',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function PUT(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const body = await request.json();
    
    // Don't allow updating certain fields
    const { orderId, productId, ...updateData } = body;
    
    const orderItem = await OrderItem.findByIdAndUpdate(
      id,
      { ...updateData },
      { new: true, runValidators: true }
    ).populate('orderId', 'orderNumber')
     .populate('productId', 'name description price');
    
    if (!orderItem) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order item not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Update order total amount
    const orderItems = await OrderItem.find({ orderId: orderItem.orderId });
    const newTotal = orderItems.reduce((sum, item) => sum + item.totalAmount, 0);
    await Order.findByIdAndUpdate(orderItem.orderId, { totalAmount: newTotal });
    
    return new Response(JSON.stringify({
      success: true,
      data: orderItem,
      message: 'Order item updated successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error updating order item:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = {};
      Object.keys(error.errors).forEach(key => {
        validationErrors[key] = error.errors[key].message;
      });
      return new Response(JSON.stringify({
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
        details: Object.values(error.errors).map(err => `${err.path}: ${err.message}`)
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to update order item',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    
    const orderItem = await OrderItem.findById(id);
    
    if (!orderItem) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Order item not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const orderId = orderItem.orderId;
    
    // Delete order item
    await OrderItem.findByIdAndDelete(id);
    
    // Update order total amount
    const remainingItems = await OrderItem.find({ orderId });
    const newTotal = remainingItems.reduce((sum, item) => sum + item.totalAmount, 0);
    await Order.findByIdAndUpdate(orderId, { totalAmount: newTotal });
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Order item deleted successfully'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting order item:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to delete order item',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
