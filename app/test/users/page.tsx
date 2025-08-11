'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface User {
  _id: string;
  username: string;
  email: string;
  isActive: boolean;
  createtime: string;
  createdAt: string;
  updatedAt: string;
}

export default function UsersTestPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });

  // Fetch users list
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      
      if (data.success) {
        setUsers(data.data);
        setMessage(`Successfully fetched ${data.count} users`);
      } else {
        setMessage('Failed to fetch users: ' + data.message);
      }
    } catch (error) {
      setMessage('Error fetching users: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Create new user
  const createUser = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('User created successfully!');
        setFormData({ username: '', email: '', password: '' });
        fetchUsers(); // Refresh list
      } else {
        let errorMessage = 'Failed to create user: ' + data.message;
        if (data.details && data.details.length > 0) {
          errorMessage += '\n\nValidation Details:\n' + data.details.join('\n');
        }
        if (data.errors) {
          errorMessage += '\n\nField Errors:\n' + Object.entries(data.errors).map(([field, error]) => `${field}: ${error}`).join('\n');
        }
        setMessage(errorMessage);
      }
    } catch (error) {
      setMessage('Error creating user: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Update user
  const updateUser = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${selectedUser._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('User updated successfully!');
        setSelectedUser(null);
        setFormData({ username: '', email: '', password: '' });
        fetchUsers(); // Refresh list
      } else {
        let errorMessage = 'Failed to update user: ' + data.message;
        if (data.details && data.details.length > 0) {
          errorMessage += '\n\nValidation Details:\n' + data.details.join('\n');
        }
        if (data.errors) {
          errorMessage += '\n\nField Errors:\n' + Object.entries(data.errors).map(([field, error]) => `${field}: ${error}`).join('\n');
        }
        setMessage(errorMessage);
      }
    } catch (error) {
      setMessage('Error updating user: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const deleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      
      if (data.success) {
        setMessage('User deleted successfully!');
        fetchUsers(); // Refresh list
      } else {
        setMessage('Failed to delete user: ' + data.message);
      }
    } catch (error) {
      setMessage('Error deleting user: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Edit user (populate form)
  const editUser = (user: User) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: ''
    });
  };

  // Cancel edit
  const cancelEdit = () => {
    setSelectedUser(null);
    setFormData({ username: '', email: '', password: '' });
  };

  useEffect(() => {
    fetchUsers();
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

      <h1 className="text-3xl font-bold mb-6">User Management API Test</h1>
      
      {/* Form Section */}
      <div className="bg-gray-50 p-6 rounded-lg mb-6">
        <h2 className="text-xl font-semibold mb-4">
          {selectedUser ? 'Edit User' : 'Create New User'}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <input
              type="text"
              placeholder="Username (3-30 characters)"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="border rounded px-3 py-2 w-full"
            />
            <div className="text-xs text-gray-500 mt-1">Must be 3-30 characters, unique</div>
          </div>
          <div>
            <input
              type="email"
              placeholder="Email (valid format)"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="border rounded px-3 py-2 w-full"
            />
            <div className="text-xs text-gray-500 mt-1">Must be valid email format, unique</div>
          </div>
          <div>
            <input
              type="password"
              placeholder="Password (min 6 characters)"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="border rounded px-3 py-2 w-full"
              disabled={selectedUser !== null}
            />
            <div className="text-xs text-gray-500 mt-1">Minimum 6 characters required</div>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={selectedUser ? updateUser : createUser}
            disabled={loading || !formData.username || !formData.email || (!selectedUser && !formData.password)}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            {loading ? 'Processing...' : (selectedUser ? 'Update User' : 'Create User')}
          </button>
          
          {selectedUser && (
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
          onClick={fetchUsers}
          disabled={loading}
          className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mr-4 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Users'}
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

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((user) => (
          <div key={user._id} className="border rounded-lg p-4 shadow-sm">
            <h3 className="text-lg font-semibold mb-2">{user.username}</h3>
            <p className="text-gray-600 mb-2">{user.email}</p>
            <div className="flex justify-between items-center mb-2">
              <span className={`inline-block px-2 py-1 text-xs rounded ${
                user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {user.isActive ? 'Active' : 'Inactive'}
              </span>
              <span className="text-xs text-gray-400">
                ID: {user._id.slice(-6)}
              </span>
            </div>
            <div className="text-xs text-gray-400 mb-3">
              Created: {new Date(user.createtime).toLocaleString()}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => editUser(user)}
                className="bg-yellow-500 hover:bg-yellow-700 text-white text-xs px-3 py-1 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => deleteUser(user._id)}
                className="bg-red-500 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {users.length === 0 && !loading && (
        <div className="text-center text-gray-500 py-8">
          No users found
        </div>
      )}
    </div>
  );
}
