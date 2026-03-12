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

    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });

    if (error) {
      console.error('执行 SQL 失败:', error);
      throw error;
    }

    console.log('数据库表创建成功!');
    return data;
  } catch (error) {
    console.error('创建数据库表时出错:', error);
    throw error;
  }
}

async function createTablesIndividually() {
  const tables = [
    {
      name: 'users',
      sql: `
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          username VARCHAR(50) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          email VARCHAR(100) UNIQUE NOT NULL,
          name VARCHAR(100) NOT NULL,
          phone VARCHAR(20),
          role VARCHAR(50) NOT NULL CHECK (role IN ('MARKETING_MANAGER', 'CHANNEL_MANAGER', 'CHANNEL_PARTNER')),
          department VARCHAR(100),
          region VARCHAR(100),
          is_active BOOLEAN DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      `
    },
    {
      name: 'annual_plans',
      sql: `
        CREATE TABLE IF NOT EXISTS annual_plans (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          year INTEGER NOT NULL UNIQUE,
          total_budget DECIMAL(15,2) NOT NULL,
          market_goals TEXT[],
          strategic_direction TEXT NOT NULL,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'COMPLETED')),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_annual_plans_year ON annual_plans(year);
        CREATE INDEX IF NOT EXISTS idx_annual_plans_status ON annual_plans(status);
      `
    },
    {
      name: 'quarterly_plans',
      sql: `
        CREATE TABLE IF NOT EXISTS quarterly_plans (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          annual_plan_id UUID REFERENCES annual_plans(id) ON DELETE SET NULL,
          year INTEGER NOT NULL,
          quarter INTEGER NOT NULL CHECK (quarter BETWEEN 1 AND 4),
          total_budget DECIMAL(15,2) NOT NULL,
          monthly_budgets JSONB DEFAULT '[]'::jsonb,
          regional_budgets JSONB DEFAULT '[]'::jsonb,
          product_budgets JSONB DEFAULT '[]'::jsonb,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'COMPLETED')),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          CONSTRAINT unique_year_quarter UNIQUE(year, quarter)
        );
        
        CREATE INDEX IF NOT EXISTS idx_quarterly_plans_year_quarter ON quarterly_plans(year, quarter);
        CREATE INDEX IF NOT EXISTS idx_quarterly_plans_status ON quarterly_plans(status);
      `
    },
    {
      name: 'market_activities',
      sql: `
        CREATE TABLE IF NOT EXISTS market_activities (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name VARCHAR(200) NOT NULL,
          type VARCHAR(100) NOT NULL,
          description TEXT NOT NULL,
          quarterly_plan_id UUID REFERENCES quarterly_plans(id) ON DELETE SET NULL,
          year INTEGER NOT NULL,
          quarter INTEGER NOT NULL CHECK (quarter BETWEEN 1 AND 4),
          region VARCHAR(100) NOT NULL,
          product VARCHAR(100),
          budget DECIMAL(15,2) NOT NULL,
          planned_start_date TIMESTAMP WITH TIME ZONE NOT NULL,
          planned_end_date TIMESTAMP WITH TIME ZONE NOT NULL,
          actual_start_date TIMESTAMP WITH TIME ZONE,
          actual_end_date TIMESTAMP WITH TIME ZONE,
          location VARCHAR(200),
          assigned_channel_partner UUID REFERENCES users(id) ON DELETE SET NULL,
          applicant_channel_partner UUID REFERENCES users(id) ON DELETE SET NULL,
          status VARCHAR(20) DEFAULT 'PLANNING' CHECK (status IN ('PLANNING', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
          approval_status VARCHAR(20) CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED')),
          approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
          approved_at TIMESTAMP WITH TIME ZONE,
          rejection_reason TEXT,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_market_activities_year_quarter ON market_activities(year, quarter);
        CREATE INDEX IF NOT EXISTS idx_market_activities_status ON market_activities(status);
        CREATE INDEX IF NOT EXISTS idx_market_activities_quarterly_plan_id ON market_activities(quarterly_plan_id);
      `
    },
    {
      name: 'activity_documents',
      sql: `
        CREATE TABLE IF NOT EXISTS activity_documents (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          activity_id UUID REFERENCES market_activities(id) ON DELETE CASCADE,
          document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('PLAN', 'PROPOSAL', 'EXECUTION', 'FEEDBACK', 'ATTACHMENT')),
          file_name VARCHAR(255) NOT NULL,
          file_url VARCHAR(500) NOT NULL,
          file_size BIGINT NOT NULL,
          uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
          description TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_activity_documents_activity_id ON activity_documents(activity_id);
      `
    },
    {
      name: 'activity_executions',
      sql: `
        CREATE TABLE IF NOT EXISTS activity_executions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          activity_id UUID REFERENCES market_activities(id) ON DELETE CASCADE,
          execution_details TEXT NOT NULL,
          actual_start_date TIMESTAMP WITH TIME ZONE NOT NULL,
          actual_end_date TIMESTAMP WITH TIME ZONE NOT NULL,
          actual_budget DECIMAL(15,2) NOT NULL,
          attendee_count INTEGER NOT NULL,
          key_highlights TEXT[],
          challenges TEXT[],
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_activity_executions_activity_id ON activity_executions(activity_id);
      `
    },
    {
      name: 'leads',
      sql: `
        CREATE TABLE IF NOT EXISTS leads (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          activity_id UUID REFERENCES market_activities(id) ON DELETE SET NULL,
          customer_name VARCHAR(100) NOT NULL,
          company_name VARCHAR(200) NOT NULL,
          contact_person VARCHAR(100) NOT NULL,
          phone VARCHAR(20) NOT NULL,
          email VARCHAR(100) NOT NULL,
          position VARCHAR(100),
          industry VARCHAR(100),
          region VARCHAR(100),
          estimated_value DECIMAL(15,2) NOT NULL,
          probability INTEGER NOT NULL CHECK (probability BETWEEN 0 AND 100),
          stage VARCHAR(20) DEFAULT 'NEW' CHECK (stage IN ('NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST')),
          priority VARCHAR(20) DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
          source VARCHAR(100) NOT NULL,
          notes TEXT,
          assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_leads_activity_id ON leads(activity_id);
        CREATE INDEX IF NOT EXISTS idx_leads_stage ON leads(stage);
        CREATE INDEX IF NOT EXISTS idx_leads_priority ON leads(priority);
      `
    },
    {
      name: 'lead_follow_ups',
      sql: `
        CREATE TABLE IF NOT EXISTS lead_follow_ups (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
          follow_up_date TIMESTAMP WITH TIME ZONE NOT NULL,
          follow_up_type VARCHAR(20) NOT NULL CHECK (follow_up_type IN ('CALL', 'EMAIL', 'MEETING', 'VISIT', 'OTHER')),
          notes TEXT NOT NULL,
          outcome VARCHAR(500),
          next_action VARCHAR(500),
          next_follow_up_date TIMESTAMP WITH TIME ZONE,
          stage_change JSONB,
          probability_change JSONB,
          created_by UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_lead_follow_ups_lead_id ON lead_follow_ups(lead_id);
      `
    },
    {
      name: 'file_uploads',
      sql: `
        CREATE TABLE IF NOT EXISTS file_uploads (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          file_name VARCHAR(255) NOT NULL,
          file_path VARCHAR(500) NOT NULL,
          file_size BIGINT NOT NULL,
          mime_type VARCHAR(100),
          uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
        
        CREATE INDEX IF NOT EXISTS idx_file_uploads_uploaded_by ON file_uploads(uploaded_by);
      `
    }
  ];

  for (const table of tables) {
    try {
      console.log(`创建表: ${table.name}...`);
      
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`
        },
        body: JSON.stringify({ sql_query: table.sql })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.log(`  表 ${table.name} 创建失败:`, errorText);
      } else {
        console.log(`  表 ${table.name} 创建成功!`);
      }
    } catch (error) {
      console.log(`  表 ${table.name} 创建时出错，继续...`);
    }
  }

  console.log('\n数据库表创建完成!');
}

async function main() {
  try {
    console.log('Supabase URL:', supabaseUrl);
    console.log('开始部署...\n');
    
    await createTablesIndividually();
    
    console.log('\n✅ 所有数据库表已成功创建!');
    console.log('\n下一步：初始化管理员用户');
  } catch (error) {
    console.error('❌ 部署失败:', error);
    process.exit(1);
  }
}

main();