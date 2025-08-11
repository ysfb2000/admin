import dbConnect from '../../../lib/mongodb';
import User from '../../../models/User';

export async function GET() {
  try {
    await dbConnect();
    
    const users = await User.find({ isActive: true })
      .select('-password') // Exclude password from response
      .sort({ createdAt: -1 });
    
    return new Response(JSON.stringify({
      success: true,
      data: users,
      count: users.length
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return new Response(JSON.stringify({
      success: false,
      message: 'Failed to fetch users',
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
    
    // Validate required fields
    const { username, password, email } = body;
    
    if (!username || !password || !email) {
      return new Response(JSON.stringify({
        success: false,
        message: 'Missing required fields: username, password, and email are required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ username }, { email }]
    });
    
    if (existingUser) {
      return new Response(JSON.stringify({
        success: false,
        message: existingUser.username === username 
          ? 'Username already exists' 
          : 'Email already exists'
      }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const user = await User.create({
      username,
      password, // In production, hash the password before saving
      email
    });
    
    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;
    
    return new Response(JSON.stringify({
      success: true,
      data: userResponse,
      message: 'User created successfully'
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    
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
      message: 'Failed to create user',
      error: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
