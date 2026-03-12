# PMDF 系统自动部署指南

## 📋 部署状态

✅ 已完成：
- 后端依赖安装
- Service Role Key 配置
- 用户初始化脚本准备

⚠️ 需要手动操作：
- 在 Supabase Dashboard 中创建数据库表

## 🔧 手动创建数据库表步骤

### 步骤 1: 登录 Supabase Dashboard
1. 访问 [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. 选择您的项目（qsryjfngfgluzfsccggo）

### 步骤 2: 打开 SQL Editor
1. 在左侧导航栏中，点击 **SQL Editor**
2. 点击 **New Query** 创建新查询

### 步骤 3: 执行 SQL 脚本
1. 打开文件：`backend/supabase_schema.sql`
2. 复制文件中的所有 SQL 内容
3. 粘贴到 SQL Editor 中
4. 点击 **Run** 执行

### 步骤 4: 验证表创建
1. 在左侧导航栏中，点击 **Table Editor**
2. 确认以下表已创建：
   - users
   - annual_plans
   - quarterly_plans
   - market_activities
   - activity_documents
   - activity_executions
   - leads
   - lead_follow_ups
   - file_uploads

## 🚀 启动系统

### 启动后端服务
```bash
npm run dev:supabase
```

### 启动前端服务
```bash
cd frontend
npm run dev
```

## 👤 初始化用户

完成表创建后，运行以下命令初始化用户：
```bash
npm run init-supabase-users
```

默认用户账号：
- 管理员: admin / admin123
- 渠道经理: channel_manager / manager123
- 渠道商: partner1 / partner123

## 🌐 访问系统

- 前端地址: http://localhost:5173
- 后端地址: http://localhost:5002

## 📝 注意事项

1. 确保 `.env` 文件中的配置正确
2. 确保数据库表已成功创建
3. 确保用户已成功初始化
4. 首次登录请使用默认账号

## 🔍 故障排查

### 问题：无法连接数据库
- 检查 `.env` 文件中的 Supabase URL 和 Key
- 确认数据库表已创建

### 问题：用户登录失败
- 确认用户已初始化
- 检查用户名和密码是否正确

### 问题：前端无法访问后端
- 确认后端服务已启动
- 检查端口是否被占用