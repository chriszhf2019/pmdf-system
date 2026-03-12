import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('缺少 Supabase 配置');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTables() {
  try {
    console.log('开始创建数据库表...');

    const sqlPath = path.join(__dirname, 'supabase_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('读取 SQL 文件成功，长度:', sql.length);

    const projectId = supabaseUrl.replace('https://', '').split('.')[0];
    console.log('项目 ID:', projectId);

    const response = await fetch(`https://api.supabase.com/v1/projects/${projectId}/database/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`
      },
      body: JSON.stringify({ query: sql })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('执行 SQL 失败:', errorText);
      throw new Error('无法执行 SQL');
    }

    const result = await response.json();
    console.log('数据库表创建成功!');
    return result;
  } catch (error) {
    console.error('创建数据库表时出错:', error);
    throw error;
  }
}

async function main() {
  try {
    console.log('Supabase URL:', supabaseUrl);
    console.log('开始部署...\n');
    
    await createTables();
    
    console.log('\n✅ 所有数据库表已成功创建!');
    console.log('\n下一步：初始化管理员用户');
  } catch (error) {
    console.error('❌ 部署失败:', error);
    console.log('\n⚠️  请手动在 Supabase Dashboard 的 SQL Editor 中执行 backend/supabase_schema.sql 文件');
    process.exit(1);
  }
}

main();