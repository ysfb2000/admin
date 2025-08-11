'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  image: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ProductsTestPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Fetch products list
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.data);
        setMessage(`Successfully fetched ${data.count} products`);
      } else {
        setMessage('Failed to fetch products: ' + data.message);
      }
    } catch (error) {
      setMessage('Error fetching products: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Create test product
  const createTestProduct = async () => {
    setLoading(true);
    try {
      const testProduct = {
        name: 'Test Product ' + new Date().toLocaleTimeString(),
        description: 'This is a test product',
        price: Math.floor(Math.random() * 1000) + 100,
        category: 'Electronics',
        stock: Math.floor(Math.random() * 100) + 1
      };

      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testProduct),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('Product created successfully!');
        fetchProducts(); // Refresh list
      } else {
        setMessage('Failed to create product: ' + data.message);
      }
    } catch (error) {
      setMessage('Error creating product: ' + error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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

      <h1 className="text-3xl font-bold mb-6">Products API Test</h1>
      
      <div className="mb-6">
        <button
          onClick={fetchProducts}
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded mr-4 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Product List'}
        </button>
        
        <button
          onClick={createTestProduct}
          disabled={loading}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Test Product'}
        </button>
      </div>

      {message && (
        <div className={`p-4 mb-4 rounded ${
          message.includes('Success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <div key={product._id} className="border rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold mb-2">{product.name}</h3>
            <p className="text-gray-600 mb-2">{product.description}</p>
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-green-600">
                ¥{product.price}
              </span>
              <span className="text-sm text-gray-500">
                Stock: {product.stock}
              </span>
            </div>
            <div className="mt-2">
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                {product.category}
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              Created: {new Date(product.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {products.length === 0 && !loading && (
        <div className="text-center text-gray-500 py-8">
          No product data available
        </div>
      )}
    </div>
  );
}
