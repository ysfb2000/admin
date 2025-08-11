'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function TestPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">API Testing Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Products Test Card */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-blue-600">Products API</h2>
                     <p className="text-gray-700 mb-4">
             Test MongoDB connection and Product CRUD operations including create, read, update, and delete products.
           </p>
           <div className="space-y-2 mb-4">
             <div className="text-sm text-gray-600">
               <strong>Features:</strong>
             </div>
             <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
              <li>Create test products with random data</li>
              <li>View all products in responsive grid</li>
              <li>MongoDB connection testing</li>
              <li>Real-time API feedback</li>
            </ul>
          </div>
          <Link 
            href="/test/products"
            className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Test Products API
          </Link>
        </div>

        {/* Users Test Card */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-green-600">Users API</h2>
                     <p className="text-gray-700 mb-4">
             Test User management with full CRUD operations including validation, error handling, and detailed feedback.
           </p>
           <div className="space-y-2 mb-4">
             <div className="text-sm text-gray-600">
               <strong>Features:</strong>
             </div>
             <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
              <li>Create, edit, and delete users</li>
              <li>Detailed validation error messages</li>
              <li>Form validation with hints</li>
              <li>Soft delete functionality</li>
            </ul>
          </div>
          <Link 
            href="/test/users"
            className="inline-block bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Test Users API
          </Link>
        </div>

        {/* Orders Test Card */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-purple-600">Orders API</h2>
                     <p className="text-gray-700 mb-4">
             Test Order management with items, delivery addresses, and status tracking including full CRUD operations.
           </p>
           <div className="space-y-2 mb-4">
             <div className="text-sm text-gray-600">
               <strong>Features:</strong>
             </div>
             <ul className="text-sm text-gray-700 list-disc list-inside space-y-1">
              <li>Create orders with multiple items</li>
              <li>Automatic order number generation</li>
              <li>Delivery address management</li>
              <li>Order status tracking</li>
            </ul>
          </div>
          <Link 
            href="/test/orders"
            className="inline-block bg-purple-500 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Test Orders API
          </Link>
        </div>
      </div>

      {/* API Documentation */}
      <div className="mt-8 bg-gray-50 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">API Endpoints</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Products API */}
          <div>
            <h3 className="font-semibold text-blue-600 mb-2">Products API</h3>
            <div className="space-y-2 text-sm">
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/products</code> - List all products</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">POST /api/products</code> - Create new product</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/products/[id]</code> - Get specific product</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">PUT /api/products/[id]</code> - Update product</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">DELETE /api/products/[id]</code> - Delete product</div>
            </div>
          </div>

          {/* Users API */}
          <div>
            <h3 className="font-semibold text-green-600 mb-2">Users API</h3>
            <div className="space-y-2 text-sm">
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/users</code> - List all users</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">POST /api/users</code> - Create new user</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/users/[id]</code> - Get specific user</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">PUT /api/users/[id]</code> - Update user</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">DELETE /api/users/[id]</code> - Delete user</div>
            </div>
          </div>

          {/* Orders API */}
          <div>
            <h3 className="font-semibold text-purple-600 mb-2">Orders API</h3>
            <div className="space-y-2 text-sm">
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/orders</code> - List all orders</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">POST /api/orders</code> - Create new order</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/orders/[id]</code> - Get specific order</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">PUT /api/orders/[id]</code> - Update order</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">DELETE /api/orders/[id]</code> - Delete order</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">GET /api/order-items</code> - List order items</div>
              <div><code className="bg-gray-200 px-2 py-1 rounded">POST /api/order-items</code> - Create order item</div>
            </div>
          </div>
        </div>
      </div>

      {/* Database Info */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">Database Connection</h3>
        <p className="text-sm text-blue-700">
          Connected to MongoDB Atlas cluster. All data is stored in the cloud and accessible via the provided APIs.
        </p>
      </div>
    </div>
  );
}
