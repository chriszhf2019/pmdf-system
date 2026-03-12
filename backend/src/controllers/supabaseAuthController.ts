import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
  userEmail?: string;
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, email, name, phone, role, department, region } = req.body;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          name,
          phone,
          role,
          department,
          region,
        },
      },
    });

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: data.user?.id,
        email: data.user?.email,
        username: data.user?.user_metadata?.username,
        name: data.user?.user_metadata?.name,
        role: data.user?.user_metadata?.role,
        department: data.user?.user_metadata?.department,
        region: data.user?.user_metadata?.region,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password } = req.body;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: username,
      password,
    });

    if (error) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }

    res.json({
      message: 'Login successful',
      token: data.session?.access_token,
      user: {
        id: data.user?.id,
        email: data.user?.email,
        username: data.user?.user_metadata?.username,
        name: data.user?.user_metadata?.name,
        role: data.user?.user_metadata?.role,
        department: data.user?.user_metadata?.department,
        region: data.user?.user_metadata?.region,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: data.user?.id,
        email: data.user?.email,
        username: data.user?.user_metadata?.username,
        name: data.user?.user_metadata?.name,
        role: data.user?.user_metadata?.role,
        department: data.user?.user_metadata?.department,
        region: data.user?.user_metadata?.region,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      res.status(500).json({ message: 'Logout failed' });
      return;
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};