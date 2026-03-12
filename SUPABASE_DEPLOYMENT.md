# PMDF 系统 - Supabase 部署完整指南

## 🎯 部署状态

### ✅ 已完成的工作
1. ✅ 后端代码迁移到 Supabase
2. ✅ 前端代码更新
3. ✅ 环境配置完成
4. ✅ SQL 数据库表结构文件已创建
5. ✅ 所有控制器已重写
6. ✅ 认证中间件已更新
7. ✅ 路由已配置
8. ✅ 服务器已创建

### ⏳ 还需要完成的工作
1. ⏳ 在 Supabase Dashboard 中创建数据库表（手动操作）
2. ⏳ 启动服务并测试

---

## 📋 详细部署步骤

### 步骤 1: 在 Supabase Dashboard 中创建数据库表

#### 1.1 访问 Supabase Dashboard
- **URL**: https://supabase.com/dashboard
- **操作**: 使用您的账号登录

#### 1.2 选择或创建项目
1. 如果您已有项目，选择它
2. 如果没有，点击 "New Project" 创建新项目
3. 记录项目 URL（格式：`https://xxx.supabase.co`）

#### 1.3 进入 SQL Editor
1. 在左侧菜单中找到并点击 "SQL Editor"
2. 确认您在正确的项目中

#### 1.4 执行 SQL 脚本
1. 打开文件：`backend/supabase_schema.sql`
2. 复制所有 SQL 语句（Ctrl+A 全选）
3. 粘贴到 SQL Editor 中
4. 点击 "Run" 按钮执行
5. 等待执行完成
6. 查看执行结果，确保没有错误

**需要创建的表**：
- users
- annual_plans
- quarterly_plans
- market_activities
- activity_documents
- activity_executions
- leads
- lead_follow_ups
- file_uploads

**预期结果**：
- 所有表创建成功
- 可以在左侧 "Table Editor" 中查看创建的表

---

### 步骤 2: 验证数据库表创建

#### 2.1 在 Supabase Dashboard 中查看表
1. 点击左侧菜单的 "Table Editor"
2. 确认所有表都已创建
3. 检查表结构是否正确

#### 2.2 验证表结构
**users 表应该包含**：
- id (UUID, 主键)
- username (VARCHAR(50), 唯一)
- password (VARCHAR(255), 必填)
- email (VARCHAR(100), 唯一)
- name (VARCHAR(100), 必填)
- phone (VARCHAR(20), 可选)
- role (VARCHAR(50), 必填，枚举值
- department (VARCHAR(100), 可选)
- region (VARCHAR(100), 可选)
- is_active (BOOLEAN, 默认 true)
- created_at (TIMESTAMP, 自动生成)
- updated_at (TIMESTAMP, 自动生成)

**索引**：
- idx_users_username
- idx_users_email
- idx_users_role

---

### 步骤 3: 配置 Supabase 项目设置

#### 3.1 获取 API 密钥
1. 在 Supabase Dashboard 中点击左侧菜单的 "Settings"
2. 进入 "API" 标签页
3. 找到以下信息：
   - Project URL: `https://qsryjfngfgluzfsccggo.supabase.co`
   - anon public key: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
   - service_role key: 需要创建

#### 3.2 创建 Service Role Key
1. 点击 "Create new service_role key"
2. 命名为 `pmdf_service_role`
3. 选择权限：
   - ✅ 可以读取所有表
   - ✅ 可以插入所有表
   - ✅ 可以更新所有表
   - ✅ 可以删除所有表
4. 点击 "Create service_role key"

**重要**：复制生成的 Service Role Key，稍后需要更新到环境变量中

---

### 步骤 4: 更新环境变量

#### 4.1 更新后端环境变量
打开 `backend/.env` 文件，更新以下内容：

```env
PORT=5002
MONGODB_URI=mongodb://localhost:27017/pmdf
SUPABASE_URL=https://qsryjfngfgluzfsccggo.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzcnlqZm5nZmdsdXpmc2NjZ2dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxODAyNTYsImV4cCI6MjA4ODc1NjI1Nn0.BXXG_ddmdqNQj1mvSSfNnGeT32iX9O_YDELZFQpKGMg
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

**注意**：
- `SUPABASE_SERVICE_ROLE_KEY` 需要从步骤 3.2 中复制
- 如果您不想创建 Service Role Key，可以跳过这一步

#### 4.2 更新前端环境变量
打开 `frontend/.env` 文件，确认内容为：

```env
VITE_API_URL=http://localhost:5002/api
```

---

### 步骤 5: 启动后端服务

#### 5.1 打开新的终端窗口

#### 5.2 启动 Supabase 版本的后端服务
```bash
# 在项目根目录执行
npm run dev:supabase
```

**预期输出**：
```
> pmdf0306@1.0.0 dev:supabase
> nodemon backend/src/serverSupabase.ts

[nodemon] 3.1.14
[nodemon] to restart at any time, enter `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: ts,json
[nodemon] starting `ts-node backend/src/serverSupabase.ts`
Server is running on port 5002
```

**验证后端启动**：
```bash
# 在另一个终端窗口测试
curl http://localhost:5002/
```

**预期输出**：
```json
{"message": "PMDF Management System API (Supabase)"}
```

---

### 步骤 6: 启动前端服务

#### 6.1 打开新的终端窗口

#### 6.2 进入前端目录
```bash
cd frontend
```

#### 6.3 启动前端开发服务器
```bash
npm run dev
```

**预期输出**：
```
  VITE v5.4.21  ready in 316 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

**验证前端启动**：
- 打开浏览器访问：http://localhost:3000
- 应该看到登录页面

---

## 🧪 功能测试流程

### 测试 1: 用户注册

**测试步骤**：
1. 访问 http://localhost:3000
2. 点击注册按钮
3. 填写注册信息：
   - 用户名: `testuser`
   - 密码: `testpass123`
   - 邮箱: `test@example.com`
   - 姓名: `测试用户`
   - 角色: 选择 `渠道商`
4. 点击注册

**预期结果**：
- ✅ 注册成功
- ✅ 用户创建到 Supabase
- ✅ 跳转到登录页面

### 测试 2: 用户登录

**测试步骤**：
1. 在登录页面输入刚才注册的账号
2. 用户名: `testuser`
3. 密码: `testpass123`
4. 点击登录

**预期结果**：
- ✅ 登录成功
- ✅ 跳转到仪表盘
- ✅ Token 存储到 localStorage

### 测试 3: 仪表盘功能

**测试步骤**：
1. 查看仪表盘是否正常加载
2. 检查预算分配图表
3. 检查活动状态统计
4. 检查 KPI 指标
5. 检查月度活动趋势图
6. 检查商机转化漏斗

**预期结果**：
- ✅ 所有图表正常显示
- ✅ 数据正确计算和展示

### 测试 4: 活动计划功能

**测试步骤**：
1. 进入"活动计划"页面
2. 点击"创建年度规划"
3. 填写年度规划信息并提交
4. 点击"创建季度规划"
5. 填写季度规划信息并提交
6. 点击"创建活动"
7. 填写活动信息并提交
8. 测试活动编辑功能
9. 测试活动审批功能

**预期结果**：
- ✅ 年度规划创建成功
- ✅ 季度规划创建成功
- ✅ 活动创建成功
- ✅ 活动编辑成功
- ✅ 活动审批功能正常

### 测试 5: 商机跟进功能

**测试步骤**：
1. 进入"商机跟进"页面
2. 点击"创建商机"
3. 填写商机信息并提交
4. 测试商机编辑功能
5. 测试商机删除功能
6. 点击"添加跟进记录"
7. 查看商机分析报表

**预期结果**：
- ✅ 商机创建成功
- ✅ 商机编辑成功
- ✅ 商机删除成功
- ✅ 跟进记录创建成功
- ✅ 商机分析报表正常显示

---

## 🔍 故障排查

### 问题 1: 后端启动失败

**错误信息**：
```
Error: Cannot find module '@supabase/supabase-js'
```

**解决方案**：
```bash
# 进入后端目录
cd backend

# 重新安装 Supabase 客户端
npm install @supabase/supabase-js @supabase/auth-helpers-react
```

---

### 问题 2: Supabase 连接失败

**错误信息**：
```
Error: Invalid API URL or key
```

**解决方案**：
1. 检查 `backend/.env` 中的 SUPABASE_URL 是否正确
2. 检查 Service Role Key 是否已添加到环境变量
3. 确认 Supabase 项目是否正常运行

---

### 问题 3: 前端启动失败

**错误信息**：
```
Error: Port 3000 is already in use
```

**解决方案**：
```bash
# 查找占用端口的进程
lsof -i :3000

# 终止占用端口的进程
kill -9 <PID>

# 重新启动前端
cd frontend
npm run dev
```

---

### 问题 4: 数据库表创建失败

**错误信息**：
```
Error: relation "public" does not exist
```

**解决方案**：
1. 检查 SQL Editor 中的表名是否正确
2. 确保使用正确的表名（如 `users` 而不是 `public`）
3. 重新执行 SQL 脚本

---

## 📊 性能优化建议

### 后端优化

1. **数据库连接池**
   - 配置 Supabase 连接池大小
   - 设置合理的连接超时时间

2. **查询优化**
   - 为常用查询字段添加索引
   - 使用 Supabase 的查询优化功能

3. **缓存策略**
   - 实现内存缓存热点数据
   - 使用 Redis 缓存频繁访问的数据

### 前端优化

1. **代码分割**
   - 使用 React.lazy() 延迟加载大型组件
   - 实现路由级别的代码分割

2. **图片优化**
   - 使用 WebP 格式优化图片
   - 实现图片懒加载

3. **状态管理**
   - 使用 React Query 或 Zustand 优化状态管理
   - 避免不必要的重新渲染

---

## 🎯 下一步建议

### 短期（1-2 周）

1. **功能完善**
   - 添加文件上传功能（使用 Supabase Storage）
   - 实现实时通知功能
   - 添加数据导出功能
   - 添加报表生成功能

2. **性能优化**
   - 实现数据库连接池
   - 添加缓存机制
   - 优化查询性能

3. **安全加固**
   - 实现 CSRF 保护
   - 添加速率限制
   - 审计日志记录
   - 数据加密

### 中期（1-3 个月）

1. **功能扩展**
   - 添加工作流引擎
   - 实现消息队列
   - 开发管理后台
   - 实现第三方集成

2. **架构优化**
   - 实现微服务架构
   - 添加负载均衡
   - 实现数据库读写分离

### 长期（3-6 个月）

1. **生态建设**
   - 开发移动端应用
   - 开发开放 API
   - 实现数据分析平台
   - 建设知识库和文档

---

## 📚 相关文档

- [README.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/README.md) - 项目文档
- [backend/supabase_schema.sql](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/backend/supabase_schema.sql) - 数据库表结构
- [SUPABASE_STARTUP.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/SUPABASE_STARTUP.md) - 启动指南
- [MIGRATION_COMPLETE.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/MIGRATION_COMPLETE.md) - 迁移完成报告

---

## ✨ 部署检查清单

### 启动前检查
- [ ] Supabase 数据库表已创建
- [ ] Service Role Key 已创建
- [ ] 环境变量已更新
- [ ] 后端依赖已安装
- [ ] 前端依赖已安装

### 启动后检查
- [ ] 后端服务成功启动（端口 5002）
- [ ] 前端服务成功启动（端口 3000）
- [ ] 后端 API 响应正常
- [ ] 前端页面正常加载

### 功能测试检查
- [ ] 用户注册功能正常
- [ ] 用户登录功能正常
- [ ] 仪表盘功能正常
- [ ] 活动计划功能正常
- [ ] 商机跟进功能正常
- [ ] 所有功能测试通过

---

## 💡 重要提示

### 关键注意事项

1. **数据库表创建**
   - 必须在 Supabase Dashboard 中手动执行 SQL 脚本
   - 这是唯一需要手动操作的步骤

2. **Service Role Key**
   - 如果不想创建，可以跳过
   - 创建后需要复制到环境变量

3. **测试账号**
   - 可以使用 Supabase Auth 注册测试账号
   - 也可以使用您现有的账号

4. **端口冲突**
   - 确保 5002 和 3000 端口未被占用
   - 如果被占用，需要终止相关进程

5. **逐步测试**
   - 先测试认证功能
   - 再测试仪表盘功能
   - 最后测试业务功能

---

**文档版本**: 2.0
**最后更新**: 2026-03-11
**状态**: ✅ 代码迁移完成，等待 Supabase 数据库表创建