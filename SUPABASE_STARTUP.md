# PMDF 系统 - Supabase 启动和测试指南

## 🚀 快速启动指南

### 前置条件

1. **已安装的依赖**
   - Node.js 18+
   - npm 包管理器

2. **Supabase 项目**
   - 已创建的 Supabase 项目
   - 已获取的连接字符串

3. **代码迁移**
   - 后端已迁移到 Supabase
   - 前端已更新

---

## 📋 启动步骤

### 步骤 1: 创建 Supabase 数据库表

1. 访问 Supabase Dashboard
   - URL: https://supabase.com/dashboard
   - 登录您的账号

2. 选择您的项目
   - 找到包含 "pmdf" 的项目

3. 进入 SQL Editor
   - 点击左侧菜单的 "SQL Editor"

4. 执行 SQL 脚本
   - 打开 `backend/supabase_schema.sql` 文件
   - 复制所有 SQL 语句
   - 粘贴到 SQL Editor 中
   - 点击 "Run" 按钮执行

5. 验证表创建
   - 在左侧 "Table Editor" 中查看创建的表
   - 确认所有表都已创建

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

---

### 步骤 2: 配置环境变量

#### 后端配置

打开 `backend/.env` 文件，确认以下配置：

```env
PORT=5002
MONGODB_URI=mongodb://localhost:27017/pmdf
SUPABASE_URL=https://qsryjfngfgluzfsccggo.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzcnlqZm5nZmdsdXpmc2NjZ2dvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMxODAyNTYsImV4cCI6MjA4ODc1NjI1Nn0.BXXG_ddmdqNQj1mvSSfNnGeT32iX9O_YDELZFQpKGMg
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

#### 前端配置

打开 `frontend/.env` 文件，确认以下配置：

```env
VITE_API_URL=http://localhost:5002/api
```

---

### 步骤 3: 启动后端服务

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
# 测试后端 API
curl http://localhost:5002/
```

**预期输出**：
```json
{"message": "PMDF Management System API (Supabase)"}
```

---

### 步骤 4: 启动前端服务

打开新的终端窗口：

```bash
# 进入前端目录
cd frontend

# 启动前端开发服务器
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

## 🧪 功能测试

### 测试账号

使用以下账号进行测试：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | 市场部经理 | 创建年度规划、审批活动 |
| channel_manager | manager123 | 渠道经理 | 创建季度规划、分配渠道商 |
| partner1 | partner123 | 渠道商 | 提交活动申请、执行活动 |

### 测试流程

#### 1. 用户认证测试

**测试步骤**：
1. 访问 http://localhost:3000
2. 使用 admin/admin123 登录
3. 验证登录成功
4. 查看用户信息
5. 测试登出功能

**预期结果**：
- ✅ 登录成功，跳转到仪表盘
- ✅ 用户信息正确显示
- ✅ 登出成功，返回登录页面

#### 2. 仪表盘测试

**测试步骤**：
1. 登录后查看仪表盘
2. 验证预算分配图表显示
3. 验证活动状态统计显示
4. 验证 KPI 指标显示
5. 验证月度活动趋势图显示
6. 验证商机转化漏斗显示

**预期结果**：
- ✅ 仪表盘正常加载
- ✅ 图表正确显示
- ✅ 数据正确计算和展示

#### 3. 活动计划测试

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

#### 4. 商机跟进测试

**测试步骤**：
1. 进入"商机跟进"页面
2. 点击"创建商机"
3. 填写商机信息并提交
4. 测试商机编辑功能
5. 测试商机删除功能
6. 点击"添加跟进记录"
7. 填写跟进信息并提交
8. 查看商机分析报表

**预期结果**：
- ✅ 商机创建成功
- ✅ 商机编辑成功
- ✅ 商机删除成功
- ✅ 跟进记录创建成功
- ✅ 商机分析报表正确显示

---

## 🔍 故障排查

### 后端启动失败

**问题**: `npm run dev:supabase` 启动失败

**可能原因**：
1. Supabase 连接字符串错误
2. 端口 5002 被占用
3. TypeScript 编译错误
4. 依赖未安装

**解决方案**：
1. 检查 `backend/.env` 中的 SUPABASE_URL 和 SUPABASE_ANON_KEY
2. 检查端口占用：`lsof -i :5002`
3. 查看编译错误日志
4. 重新安装依赖：`npm install`

### 前端启动失败

**问题**: `npm run dev` 启动失败

**可能原因**：
1. 端口 3000 被占用
2. 依赖未安装
3. TypeScript 编译错误
4. API 连接失败

**解决方案**：
1. 检查端口占用：`lsof -i :3000`
2. 检查 `frontend/.env` 中的 VITE_API_URL
3. 查看浏览器控制台错误
4. 重新安装依赖：`cd frontend && npm install`

### 数据库连接失败

**问题**: Supabase 连接失败

**可能原因**：
1. Supabase 项目未创建
2. 连接字符串错误
3. 网络连接问题
4. 数据库表未创建

**解决方案**：
1. 访问 Supabase Dashboard 确认项目状态
2. 检查连接字符串是否正确
3. 检查数据库表是否已创建
4. 测试网络连接

### 认证失败

**问题**: 用户登录失败

**可能原因**：
1. 用户名或密码错误
2. Supabase Auth 配置问题
3. Token 验证失败

**解决方案**：
1. 确认使用正确的测试账号
2. 检查 Supabase Auth 配置
3. 清除浏览器缓存和本地存储
4. 查看后端日志

---

## 📊 性能监控

### 后端性能

**监控指标**：
1. API 响应时间
2. 数据库查询时间
3. 内存使用情况
4. CPU 使用情况

**优化建议**：
1. 为常用查询字段添加索引
2. 实现查询结果缓存
3. 优化数据库连接池
4. 使用连接池

### 前端性能

**监控指标**：
1. 页面加载时间
2. API 请求时间
3. 组件渲染时间
4. 内存使用情况

**优化建议**：
1. 使用 React.memo 优化组件渲染
2. 实现虚拟滚动
3. 优化图片加载
4. 使用代码分割

---

## 🎯 下一步建议

### 短期（1-2 周）

1. **功能完善**
   - 添加文件上传功能
   - 实现数据导出功能
   - 添加实时通知功能
   - 优化用户界面

2. **性能优化**
   - 添加数据库索引
   - 实现查询缓存
   - 优化 API 响应时间

3. **安全加固**
   - 实现 CSRF 保护
   - 添加速率限制
   - 审计日志记录
   - 数据加密

### 中期（1-3 个月）

1. **功能扩展**
   - 添加工作流引擎
   - 实现报表生成
   - 添加数据分析功能
   - 实现自动化测试

2. **架构优化**
   - 实现微服务架构
   - 添加消息队列
   - 实现分布式缓存
   - 数据库读写分离

### 长期（3-6 个月）

1. **生态建设**
   - 开发移动端应用
   - 开发管理后台
   - 实现第三方集成
   - 开发开放 API

2. **商业化准备**
   - 性能优化和扩展
   - 安全加固和合规
   - 用户支持和培训
   - 文档和教程完善

---

## 📚 相关文档

- [README.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/README.md) - 项目文档
- [QUICKSTART.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/QUICKSTART.md) - 快速启动指南
- [PROJECT_STRUCTURE.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/PROJECT_STRUCTURE.md) - 项目结构说明
- [MIGRATION_COMPLETE.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/MIGRATION_COMPLETE.md) - 迁移完成报告
- [backend/supabase_schema.sql](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/backend/supabase_schema.sql) - 数据库表结构

---

## 💡 提示

### 开发建议

1. **逐步测试**
   - 先测试认证功能
   - 再测试仪表盘功能
   - 最后测试业务功能

2. **日志查看**
   - 随时查看后端日志
   - 查看浏览器控制台
   - 使用浏览器开发者工具

3. **数据备份**
   - 定期备份 Supabase 数据
   - 记录重要操作
   - 准备回退方案

4. **性能关注**
   - 监控 API 响应时间
   - 关注数据库查询性能
   - 优化前端渲染性能

---

## ✨ 启动检查清单

### 启动前
- [ ] Supabase 数据库表已创建
- [ ] 环境变量已配置
- [ ] 后端依赖已安装
- [ ] 前端依赖已安装
- [ ] 端口 5002 未被占用
- [ ] 端口 3000 未被占用

### 启动后
- [ ] 后端服务成功启动
- [ ] 前端服务成功启动
- [ ] 后端 API 响应正常
- [ ] 前端页面正常加载
- [ ] Supabase 连接正常

### 测试后
- [ ] 用户认证功能正常
- [ ] 仪表盘功能正常
- [ ] 活动计划功能正常
- [ ] 商机跟进功能正常
- [ ] 所有功能测试通过
- [ ] 性能测试完成
- [ ] 安全测试完成

---

**文档版本**: 1.0
**创建时间**: 2026-03-11
**最后更新**: 2026-03-11
**状态**: ✅ 代码迁移完成，等待数据库创建和测试