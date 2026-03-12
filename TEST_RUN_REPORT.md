# PMDF 管理系统 - 试运行状态报告

## 🎉 试运行成功！

系统已成功启动，以下是当前状态：

## ✅ 服务状态

| 服务 | 状态 | 地址 | 说明 |
|------|------|------|------|
| **后端 API** | ✅ 运行中 | http://localhost:5000 | Express + TypeScript |
| **前端应用** | ✅ 运行中 | http://localhost:3000 | React + Vite |
| **MongoDB** | ❌ 未运行 | localhost:27017 | 需要启动 |

## 🌐 访问地址

- **前端界面**: http://localhost:3000
- **后端 API**: http://localhost:5000
- **API 文档**: http://localhost:5000/ (根路径)

## 📝 当前可测试功能

### ✅ 可以测试（无需 MongoDB）

1. **前端界面**
   - 登录页面 UI
   - 主布局和导航菜单
   - 各页面布局和组件
   - 表单交互界面
   - 响应式设计

2. **后端 API**
   - 健康检查: `GET /`
   - 路由响应（会返回数据库连接错误）

### ❌ 需要 MongoDB 才能测试

1. **用户认证**
   - 用户登录
   - 用户注册
   - 获取用户信息

2. **业务功能**
   - 仪表盘数据展示
   - 活动计划管理
   - 活动执行管理
   - 活动反馈管理
   - 商机跟进管理

## 🚀 完整测试步骤

### 步骤 1: 启动 MongoDB

选择以下任一方式：

#### 方式 A - 使用 Homebrew (macOS)
```bash
# 安装 MongoDB
brew install mongodb-community

# 启动 MongoDB
brew services start mongodb-community

# 验证运行状态
lsof -i :27017
```

#### 方式 B - 使用 Docker
```bash
# 启动 MongoDB 容器
docker run -d -p 27017:27017 --name mongodb mongo:latest

# 验证运行状态
docker ps | grep mongodb
```

#### 方式 C - 使用 MongoDB Atlas (免费云数据库)
1. 访问 https://www.mongodb.com/cloud/atlas
2. 注册并创建免费集群（M0 免费版）
3. 获取连接字符串
4. 修改 `backend/.env` 文件：
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pmdf?retryWrites=true&w=majority
   ```

### 步骤 2: 初始化数据库用户

```bash
# 在项目根目录执行
npm run init-users
```

这将创建以下测试用户：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | 市场部经理 | 创建年度规划、审批活动 |
| channel_manager | manager123 | 渠道经理 | 创建季度规划、分配渠道商 |
| partner1 | partner123 | 渠道商 | 提交活动申请、执行活动 |

### 步骤 3: 访问系统

1. 打开浏览器访问: http://localhost:3000
2. 使用测试账号登录
3. 开始测试各项功能

## 🧪 功能测试清单

### 1. 用户认证测试
- [ ] 使用 admin/admin123 登录
- [ ] 使用 channel_manager/manager123 登录
- [ ] 使用 partner1/partner123 登录
- [ ] 测试登出功能
- [ ] 测试权限控制（不同角色看到不同功能）

### 2. 仪表盘测试
- [ ] 查看预算分配图表
- [ ] 查看活动状态统计
- [ ] 查看 KPI 指标
- [ ] 查看月度活动趋势
- [ ] 查看商机转化漏斗

### 3. 活动计划测试（市场部经理）
- [ ] 创建年度规划
- [ ] 查看年度规划列表
- [ ] 编辑年度规划

### 4. 活动计划测试（渠道经理）
- [ ] 创建季度规划
- [ ] 创建市场活动
- [ ] 分配渠道商到活动
- [ ] 查看活动列表
- [ ] 编辑活动信息

### 5. 活动执行测试（渠道商）
- [ ] 查看分配的活动
- [ ] 提交活动申请
- [ ] 开始活动执行
- [ ] 创建执行记录
- [ ] 更新执行记录
- [ ] 上传活动文档

### 6. 活动反馈测试（渠道商）
- [ ] 查看已完成的活动
- [ ] 上传反馈文档
- [ ] 添加商机信息
- [ ] 完成活动

### 7. 商机跟进测试
- [ ] 创建商机
- [ ] 编辑商机
- [ ] 删除商机
- [ ] 查看商机详情
- [ ] 添加跟进记录
- [ ] 查看商机分析报表

## 🐛 常见问题排查

### 问题 1: 前端页面显示空白
**原因**: 可能是编译错误或路由问题

**解决方案**:
1. 打开浏览器开发者工具（F12）
2. 查看 Console 标签的错误信息
3. 查看 Network 标签的请求状态
4. 刷新页面（Ctrl+R 或 Cmd+R）

### 问题 2: 登录后立即退出
**原因**: Token 存储或验证问题

**解决方案**:
1. 清除浏览器缓存和本地存储
2. 检查后端 JWT_SECRET 配置
3. 查看浏览器 Console 的错误信息

### 问题 3: API 请求失败
**原因**: 后端服务未运行或 MongoDB 连接失败

**解决方案**:
1. 确认后端服务运行在 http://localhost:5000
2. 确认 MongoDB 已启动
3. 检查 `frontend/.env` 中的 `VITE_API_URL` 配置
4. 查看后端终端的错误日志

### 问题 4: 文件上传失败
**原因**: uploads 目录不存在或权限问题

**解决方案**:
```bash
# 创建 uploads 目录
mkdir -p backend/uploads

# 设置权限
chmod 755 backend/uploads
```

## 📊 性能监控

### 后端性能

查看后端终端的响应时间日志，关注：
- API 响应时间
- 数据库查询时间
- 内存使用情况

### 前端性能

使用浏览器开发者工具：
1. 打开 Performance 标签
2. 点击录制按钮
3. 执行一些操作
4. 停止录制并分析性能

## 🔧 开发工具

### 后端调试

```bash
# 启动调试模式
NODE_ENV=development npm run dev

# 查看详细日志
DEBUG=* npm run dev
```

### 前端调试

1. 打开浏览器开发者工具（F12）
2. 使用 React DevTools 扩展
3. 查看 Console 标签的错误
4. 查看 Network 标签的 API 请求

### 数据库调试

```bash
# 连接到 MongoDB
mongosh mongodb://localhost:27017/pmdf

# 查看所有集合
show collections

# 查询用户
db.users.find()

# 查询活动
db.marketactivities.find()
```

## 📚 相关文档

- [README.md](README.md) - 完整项目文档
- [QUICKSTART.md](QUICKSTART.md) - 快速启动指南
- [TESTING.md](TESTING.md) - 详细测试指南
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - 项目结构说明

## 🎯 下一步建议

1. **立即行动**: 启动 MongoDB 并完成完整功能测试
2. **数据准备**: 创建测试数据以验证所有功能
3. **性能测试**: 进行压力测试确保系统稳定性
4. **安全测试**: 验证权限控制和数据安全
5. **用户反馈**: 收集用户使用反馈并优化

## 💡 提示

- 首次使用建议从市场部经理账号开始测试
- 测试时注意观察不同角色的权限差异
- 建议创建多个测试数据以验证系统功能
- 遇到问题时先查看浏览器 Console 的错误信息

---

**状态**: ✅ 系统已成功启动，等待 MongoDB 连接
**下一步**: 启动 MongoDB 并初始化用户数据
**访问地址**: http://localhost:3000