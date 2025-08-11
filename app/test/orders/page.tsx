'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface User {
  _id: string;
  username: string;
  email: string;
}

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
}

interface OrderItem {
  _id: string;
  orderId: string;
  productId: Product;
  quantity: number;
  price: number;
  totalAmount: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  userId: User;
  totalAmount: number;
  deliveryAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  status: string;
  notes: string;
  createtime: string;
  createdAt: string;
  updatedAt: string;
}

export default function OrdersTestPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [formData, setFormData] = useState({
    userId: '',
    totalAmount: 0,
    deliveryAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'United States'
    },
    items: [{ productId: '', quantity: 1, price: 0 }],
    notes: ''
  });

  // Fetch orders list
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      
      if (data.success) {
        setOrders(data.data);
        setMessage(`Successfully fetched ${data.count} orders`);
      } else {
        setMessage('Failed to fetch orders: ' + data.message);
      }
    } catch (error) {
      setMessage('Error fetching orders: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users for dropdown
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  // Fetch products for dropdown
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  // Create new order
  const createOrder = async () => {
    setLoading(true);
    try {
      // Calculate total amount
      const totalAmount = formData.items.reduce((sum, item) => {
        const itemTotal = (item.quantity || 0) * (item.price || 0);
        console.log(`Item calculation: ${item.quantity} * ${item.price} = ${itemTotal}`); // Debug log
        return sum + itemTotal;
      }, 0);
      
      console.log('Final total amount:', totalAmount); // Debug log
      
      // Validate total amount
      if (totalAmount <= 0) {
        setMessage('Error: Total amount must be greater than 0. Please check your order items.');
        setLoading(false);
        return;
      }
      
      const orderData = {
        ...formData,
        totalAmount
      };

      console.log('Sending order data:', orderData); // Debug log

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Order created successfully!');
        resetForm();
        fetchOrders(); // Refresh list
      } else {
        let errorMessage = 'Failed to create order: ' + data.message;
        if (data.details && data.details.length > 0) {
          errorMessage += '\n\nValidation Details:\n' + data.details.join('\n');
        }
        if (data.errors) {
          errorMessage += '\n\nField Errors:\n' + Object.entries(data.errors).map(([field, error]) => `${field}: ${error}`).join('\n');
        }
        setMessage(errorMessage);
      }
    } catch (error) {
      setMessage('Error creating order: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Update order
  const updateOrder = async () => {
    if (!selectedOrder) return;
    
    setLoading(true);
    try {
      const updateData = {
        totalAmount: formData.totalAmount,
        deliveryAddress: formData.deliveryAddress,
        status: selectedOrder.status,
        notes: formData.notes
      };

      const response = await fetch(`/api/orders/${selectedOrder._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Order updated successfully!');
        setSelectedOrder(null);
        resetForm();
        fetchOrders(); // Refresh list
      } else {
        let errorMessage = 'Failed to update order: ' + data.message;
        if (data.details && data.details.length > 0) {
          errorMessage += '\n\nValidation Details:\n' + data.details.join('\n');
        }
        if (data.errors) {
          errorMessage += '\n\nField Errors:\n' + Object.entries(data.errors).map(([field, error]) => `${field}: ${error}`).join('\n');
        }
        setMessage(errorMessage);
      }
    } catch (error) {
      setMessage('Error updating order: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Delete order
  const deleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to delete this order? This will also delete all order items.')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Order deleted successfully!');
        fetchOrders(); // Refresh list
      } else {
        setMessage('Failed to delete order: ' + data.message);
      }
    } catch (error) {
      setMessage('Error deleting order: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Edit order (populate form)
  const editOrder = (order: Order) => {
    setSelectedOrder(order);
    setFormData({
      userId: order.userId._id,
      totalAmount: order.totalAmount,
      deliveryAddress: order.deliveryAddress,
      items: [{ productId: '', quantity: 1, price: 0 }],
      notes: order.notes
    });
  };

  // Cancel edit
  const cancelEdit = () => {
    setSelectedOrder(null);
    resetForm();
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      userId: '',
      totalAmount: 0,
      deliveryAddress: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'United States'
      },
      items: [{ productId: '', quantity: 1, price: 0 }],
      notes: ''
    });
  };

  // Add item to order
  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1, price: 0 }]
    }));
  };

  // Remove item from order
  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  // Update item
  const updateItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  // Update product price when product is selected
  const handleProductChange = (index: number, productId: string) => {
    const product = products.find(p => p._id === productId);
    updateItem(index, 'productId', productId);
    if (product) {
      updateItem(index, 'price', product.price);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchUsers();
    fetchProducts();
  }, []);

  return (
    <div className="container mx-auto p-6">
      {/* Navigation */}
      <div className="mb-6">
        <Link 
          href="/test"
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          ← Back to Test Dashboard
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-6">Orders API Test</h1>
      
      {/* Form Section */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">
          {selectedOrder ? 'Edit Order' : 'Create New Order'}
        </h2>
        
        {/* User Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">User</label>
          <select
            value={formData.userId}
            onChange={(e) => setFormData({...formData, userId: e.target.value})}
            className="border rounded px-3 py-2 w-full"
            disabled={selectedOrder !== null}
          >
            <option value="">Select a user</option>
            {users.map(user => (
              <option key={user._id} value={user._id}>
                {user.username} ({user.email})
              </option>
            ))}
          </select>
        </div>

        {/* Delivery Address */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-2">Street Address</label>
            <input
              type="text"
              value={formData.deliveryAddress.street}
              onChange={(e) => setFormData({
                ...formData, 
                deliveryAddress: {...formData.deliveryAddress, street: e.target.value}
              })}
              className="border rounded px-3 py-2 w-full"
              placeholder="123 Main St"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">City</label>
            <input
              type="text"
              value={formData.deliveryAddress.city}
              onChange={(e) => setFormData({
                ...formData, 
                deliveryAddress: {...formData.deliveryAddress, city: e.target.value}
              })}
              className="border rounded px-3 py-2 w-full"
              placeholder="New York"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">State</label>
            <input
              type="text"
              value={formData.deliveryAddress.state}
              onChange={(e) => setFormData({
                ...formData, 
                deliveryAddress: {...formData.deliveryAddress, state: e.target.value}
              })}
              className="border rounded px-3 py-2 w-full"
              placeholder="NY"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">ZIP Code</label>
            <input
              type="text"
              value={formData.deliveryAddress.zipCode}
              onChange={(e) => setFormData({
                ...formData, 
                deliveryAddress: {...formData.deliveryAddress, zipCode: e.target.value}
              })}
              className="border rounded px-3 py-2 w-full"
              placeholder="10001"
            />
          </div>
        </div>

        {/* Order Items */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium">Order Items</label>
            <button
              type="button"
              onClick={addItem}
              className="bg-green-500 hover:bg-green-700 text-white text-xs px-3 py-1 rounded"
            >
              Add Item
            </button>
          </div>
          
          {formData.items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-2 p-3 border rounded">
              <div>
                <label className="block text-xs font-medium mb-1">Product</label>
                <select
                  value={item.productId}
                  onChange={(e) => handleProductChange(index, e.target.value)}
                  className="border rounded px-2 py-1 w-full text-sm"
                >
                  <option value="">Select product</option>
                  {products.map(product => (
                    <option key={product._id} value={product._id}>
                      {product.name} - ${product.price}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Quantity</label>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                  className="border rounded px-2 py-1 w-full text-sm"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Price</label>
                <input
                  type="number"
                  value={item.price}
                  onChange={(e) => updateItem(index, 'price', parseFloat(e.target.value) || 0)}
                  className="border rounded px-2 py-1 w-full text-sm"
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="bg-red-500 hover:bg-red-700 text-white text-xs px-2 py-1 rounded"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

                 {/* Total Amount Display */}
         <div className="mb-4">
           <div className="text-sm text-gray-600 mb-2">
             <strong>Calculated Total:</strong> ${formData.items.reduce((sum, item) => sum + ((item.quantity || 0) * (item.price || 0)), 0).toFixed(2)}
           </div>
         </div>

         {/* Notes */}
         <div className="mb-4">
           <label className="block text-sm font-medium mb-2">Notes</label>
           <textarea
             value={formData.notes}
             onChange={(e) => setFormData({...formData, notes: e.target.value})}
             className="border rounded px-3 py-2 w-full"
             rows={3}
             placeholder="Order notes..."
           />
         </div>
        
        <div className="flex gap-2">
          <button
            onClick={selectedOrder ? updateOrder : createOrder}
            disabled={loading || !formData.userId || formData.items.length === 0 || 
              formData.items.some(item => !item.productId || !item.quantity || !item.price)}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {loading ? 'Processing...' : (selectedOrder ? 'Update Order' : 'Create Order')}
          </button>
          
          {selectedOrder && (
            <button
              onClick={cancelEdit}
              className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mb-6">
        <button
          onClick={fetchOrders}
          disabled={loading}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-4 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Orders'}
        </button>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`p-4 mb-4 rounded ${
          message.includes('Success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          <div className="whitespace-pre-line font-mono text-sm">
            {message}
          </div>
        </div>
      )}

      {/* Orders List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orders.map((order) => (
          <div key={order._id} className="border rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold mb-2">{order.orderNumber}</h3>
            <p className="text-gray-600 mb-2">Customer: {order.userId.username}</p>
            <div className="flex justify-between items-center mb-2">
              <span className="text-lg font-bold text-green-600">
                ${order.totalAmount.toFixed(2)}
              </span>
              <span className={`inline-block px-2 py-1 text-xs rounded ${
                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {order.status.toUpperCase()}
              </span>
            </div>
            <div className="text-xs text-gray-500 mb-2">
              {order.deliveryAddress.street}, {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
            </div>
            <div className="text-xs text-gray-400 mb-3">
              Created: {new Date(order.createtime).toLocaleString()}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => editOrder(order)}
                className="bg-yellow-500 hover:bg-yellow-700 text-white text-xs px-3 py-1 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => deleteOrder(order._id)}
                className="bg-red-500 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && !loading && (
        <div className="text-center text-gray-500 py-8">
          No orders found
        </div>
      )}
    </div>
  );
}
