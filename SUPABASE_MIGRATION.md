# PMDF 管理系统 - Supabase 迁移指南

## 🎯 迁移概述

### 当前架构
- **数据库**: MongoDB (Mongoose)
- **后端**: Node.js + Express + TypeScript
- **前端**: React + TypeScript + Vite

### 目标架构
- **数据库**: PostgreSQL (Supabase)
- **后端**: Node.js + Express + TypeScript
- **前端**: React + TypeScript + Vite

---

## 📋 迁移步骤

### 步骤 1: 创建 Supabase 项目

1. 访问 https://supabase.com
2. 注册或登录
3. 创建新项目
4. 获取项目配置信息：
   - Project URL
   - Anon Public Key
   - Service Role Key
   - Database URL

### 步骤 2: 安装 Supabase 客户端

```bash
# 安装 Supabase 客户端
npm install @supabase/supabase-js @supabase/auth-helpers-react

# 安装类型定义
npm install -D @supabase/supabase-js
```

### 步骤 3: 配置环境变量

创建 `backend/.env` 文件：

```env
PORT=5002
SUPABASE_URL=https://qsryjfngfgluzfsccggo.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzcnlqZm5nZmdsdXpmc2NjZ2dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxODAyNTYsImV4cCI6MjA4ODc1NjI1Nn0.BXXG_ddmdqNQj1mvSSfNnGeT32iX9O_YDELZFQpKGMg
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

**注意**: 
- `SUPABASE_URL`: 您的 Supabase 项目 URL
- `SUPABASE_ANON_KEY`: 从 Supabase 项目设置中获取
- `SUPABASE_SERVICE_ROLE_KEY`: 从 Supabase 项目设置中获取

### 步骤 4: 创建数据库表

在 Supabase Dashboard 中创建以下表：

#### users 表
```sql
CREATE TABLE users (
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

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
```

#### annual_plans 表
```sql
CREATE TABLE annual_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  year INTEGER NOT NULL UNIQUE,
  total_budget DECIMAL(15,2) NOT NULL,
  market_goals TEXT[],
  strategic_direction TEXT NOT NULL,
  created_by UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'COMPLETED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_annual_plans_year ON annual_plans(year);
```

#### quarterly_plans 表
```sql
CREATE TABLE quarterly_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  annual_plan_id UUID REFERENCES annual_plans(id),
  year INTEGER NOT NULL,
  quarter INTEGER NOT NULL CHECK (quarter BETWEEN 1 AND 4),
  total_budget DECIMAL(15,2) NOT NULL,
  monthly_budgets JSONB,
  regional_budgets JSONB,
  product_budgets JSONB,
  created_by UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'APPROVED', 'ACTIVE', 'COMPLETED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(year, quarter)
);

CREATE INDEX idx_quarterly_plans_year_quarter ON quarterly_plans(year, quarter);
```

#### market_activities 表
```sql
CREATE TABLE market_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  quarterly_plan_id UUID REFERENCES quarterly_plans(id),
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
  assigned_channel_partner UUID REFERENCES users(id),
  applicant_channel_partner UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'PLANNING' CHECK (status IN ('PLANNING', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
  approval_status VARCHAR(20) CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_market_activities_year_quarter ON market_activities(year, quarter);
CREATE INDEX idx_market_activities_status ON market_activities(status);
```

#### activity_documents 表
```sql
CREATE TABLE activity_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID REFERENCES market_activities(id),
  document_type VARCHAR(20) NOT NULL CHECK (document_type IN ('PLAN', 'PROPOSAL', 'EXECUTION', 'FEEDBACK', 'ATTACHMENT')),
  file_name VARCHAR(255) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  file_size BIGINT NOT NULL,
  uploaded_by UUID REFERENCES users(id),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_activity_documents_activity_id ON activity_documents(activity_id);
```

#### activity_executions 表
```sql
CREATE TABLE activity_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID REFERENCES market_activities(id),
  execution_details TEXT NOT NULL,
  actual_start_date TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_end_date TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_budget DECIMAL(15,2) NOT NULL,
  attendee_count INTEGER NOT NULL,
  key_highlights TEXT[],
  challenges TEXT[],
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_activity_executions_activity_id ON activity_executions(activity_id);
```

#### leads 表
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID REFERENCES market_activities(id),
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
  assigned_to UUID REFERENCES users(id),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_leads_activity_id ON leads(activity_id);
CREATE INDEX idx_leads_stage ON leads(stage);
CREATE INDEX idx_leads_priority ON leads(priority);
```

#### lead_follow_ups 表
```sql
CREATE TABLE lead_follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id),
  follow_up_date TIMESTAMP WITH TIME ZONE NOT NULL,
  follow_up_type VARCHAR(20) NOT NULL CHECK (follow_up_type IN ('CALL', 'EMAIL', 'MEETING', 'VISIT', 'OTHER')),
  notes TEXT NOT NULL,
  outcome VARCHAR(500),
  next_action VARCHAR(500),
  next_follow_up_date TIMESTAMP WITH TIME ZONE,
  stage_change JSONB,
  probability_change JSONB,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_lead_follow_ups_lead_id ON lead_follow_ups(lead_id);
```

---

## 🔧 代码迁移

### 步骤 5: 创建 Supabase 客户端配置

创建 `backend/src/config/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const getSupabaseClient = () => {
  return supabase;
};
```

### 步骤 6: 重写数据访问层

需要将所有 Mongoose 模型替换为 Supabase 查询。

**示例 - 用户查询**:

```typescript
// MongoDB (Mongoose)
const user = await User.findOne({ username });

// Supabase
const { data, error } = await supabase
  .from('users')
  .select('*')
  .eq('username', username)
  .single();
```

**示例 - 插入数据**:

```typescript
// MongoDB (Mongoose)
const user = new User(userData);
await user.save();

// Supabase
const { data, error } = await supabase
  .from('users')
  .insert(userData)
  .select();
```

---

## 📊 迁移工作量评估

| 任务 | 工作量 | 难度 | 预计时间 |
|------|---------|-------|---------|
| 创建数据库表 | 中 | 低 | 1-2 小时 |
| 重写数据访问层 | 高 | 高 | 2-3 天 |
| 重写控制器 | 高 | 高 | 2-3 天 |
| 重写前端类型 | 中 | 中 | 1-2 天 |
| 测试和调试 | 中 | 中 | 1-2 天 |
| **总计** | - | - | **6-12 天** |

---

## ⚠️ 注意事项

### 1. 数据类型差异

- MongoDB: 文档数据库，支持嵌套结构
- PostgreSQL: 关系型数据库，需要规范化设计

**影响**: 需要调整数据模型设计

### 2. 查询语法差异

- MongoDB: 使用 Mongoose 查询语法
- Supabase: 使用 SQL 语法或 Supabase 客户端 API

**影响**: 需要学习新的查询方式

### 3. 关系处理

- MongoDB: 内嵌文档
- PostgreSQL: 外键关系

**影响**: 需要使用 JOIN 查询

### 4. 认证方式

- MongoDB: 使用 JWT
- Supabase: 可以使用 Supabase Auth 或继续使用 JWT

**建议**: 继续使用 JWT 以减少改动

---

## 🎯 推荐方案

### 方案 A: 渐进式迁移（推荐）⭐⭐⭐⭐

**步骤**:
1. 保留 MongoDB，添加 Supabase 支持
2. 创建数据同步层
3. 逐步迁移功能模块
4. 测试验证
5. 完全切换到 Supabase

**优势**:
- ✅ 风险低
- ✅ 可以逐步验证
- ✅ 有回退方案

**时间**: 2-3 周

### 方案 B: 一次性迁移

**步骤**:
1. 创建 Supabase 数据库表
2. 重写所有数据访问层
3. 重写所有控制器
4. 测试验证
5. 切换到 Supabase

**优势**:
- ✅ 一次性完成
- ✅ 代码更清晰

**劣势**:
- ❌ 风险高
- ❌ 测试工作量大

**时间**: 1-2 周

---

## 🚀 快速开始

### 最小化迁移（仅认证）

如果您只想快速使用 Supabase，可以先迁移认证功能：

1. **创建 Supabase 项目**
2. **配置环境变量**
3. **安装 Supabase 客户端**
4. **重写认证控制器**
5. **测试登录功能**

这样可以快速获得 Supabase 的优势（国内访问快、免费额度），同时保持其他功能使用 MongoDB。

---

## 💡 建议

### 对于您的场景

**推荐**: 渐进式迁移

**理由**:
1. PMDF 系统功能复杂，一次性迁移风险高
2. 可以先迁移认证功能，验证 Supabase 连接
3. 逐步迁移其他功能模块
4. 保持 MongoDB 作为备份，确保数据安全

### 下一步行动

1. **立即**: 创建 Supabase 项目并获取连接信息
2. **短期**: 迁移认证功能到 Supabase
3. **中期**: 评估是否完全迁移到 Supabase
4. **长期**: 根据实际使用情况决定最终方案

---

## 📞 需要帮助？

迁移到 Supabase 是一个较大的工程，需要：

1. 重写所有数据库操作代码
2. 调整数据模型设计
3. 测试所有功能
4. 处理数据类型差异

如果您需要帮助进行迁移，请告诉我：
- 您希望采用哪种迁移方案（渐进式或一次性）
- 您的优先级（快速开始 vs 完整迁移）
- 您的时间安排

我可以为您提供详细的迁移代码和指导。