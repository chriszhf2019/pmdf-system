import { Pool } from 'pg';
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

console.log('Supabase URL:', supabaseUrl);

async function createTables() {
  const connectionString = supabaseUrl.replace('https://', 'postgresql://postgres.qsryjfngfgluzfsccggo:' + supabaseKey + '@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres');
  
  const pool = new Pool({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('连接到 Supabase 数据库...');
    const client = await pool.connect();
    console.log('连接成功!');

    const sqlPath = path.join(__dirname, 'supabase_schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('开始创建数据库表...');
    await client.query(sql);
    console.log('数据库表创建成功!');

    client.release();
  } catch (error) {
    console.error('创建数据库表时出错:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

createTables().then(() => {
  console.log('部署完成!');
  process.exit(0);
}).catch((error) => {
  console.error('部署失败:', error);
  process.exit(1);
});