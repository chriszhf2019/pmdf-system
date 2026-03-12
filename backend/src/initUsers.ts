import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User';

dotenv.config();

const initializeUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pmdf');
    console.log('MongoDB connected successfully');

    const users = [
      {
        username: 'admin',
        password: 'admin123',
        email: 'admin@pmdf.com',
        name: '管理员',
        role: 'MARKETING_MANAGER',
        department: '市场部',
      },
      {
        username: 'channel_manager',
        password: 'manager123',
        email: 'manager@pmdf.com',
        name: '渠道经理',
        role: 'CHANNEL_MANAGER',
        department: '渠道部',
        region: '华东区',
      },
      {
        username: 'partner1',
        password: 'partner123',
        email: 'partner1@pmdf.com',
        name: '渠道商1',
        role: 'CHANNEL_PARTNER',
        region: '上海',
      },
    ];

    for (const userData of users) {
      const existingUser = await User.findOne({ username: userData.username });
      if (existingUser) {
        console.log(`User ${userData.username} already exists`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = new User({
        ...userData,
        password: hashedPassword,
      });

      await user.save();
      console.log(`User ${userData.username} created successfully`);
    }

    console.log('User initialization completed');
    process.exit(0);
  } catch (error) {
    console.error('Error initializing users:', error);
    process.exit(1);
  }
};

initializeUsers();