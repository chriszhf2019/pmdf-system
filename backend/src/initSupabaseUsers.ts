import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('缺少 Supabase 配置');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const initializeUsers = async () => {
  try {
    console.log('开始初始化用户...');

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
      const { data: existingUser, error: checkError } = await supabase
        .from('users')
        .select('*')
        .eq('username', userData.username)
        .single();

      if (existingUser) {
        console.log(`用户 ${userData.username} 已存在，跳过`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);

      const { data, error } = await supabase
        .from('users')
        .insert([
          {
            ...userData,
            password: hashedPassword,
            is_active: true,
          },
        ])
        .select();

      if (error) {
        console.error(`创建用户 ${userData.username} 失败:`, error);
        continue;
      }

      console.log(`用户 ${userData.username} 创建成功!`);
    }

    console.log('\n✅ 用户初始化完成!');
    console.log('\n默认用户账号:');
    console.log('1. 管理员: admin / admin123');
    console.log('2. 渠道经理: channel_manager / manager123');
    console.log('3. 渠道商: partner1 / partner123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ 用户初始化失败:', error);
    process.exit(1);
  }
};

initializeUsers();