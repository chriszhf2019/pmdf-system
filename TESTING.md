# PMDF 管理系统 - 测试指南

## 当前状态

✅ **后端服务**: 已启动并运行在 http://localhost:5000
❌ **MongoDB**: 未运行（需要启动才能使用完整功能）
✅ **前端依赖**: 已安装
⏳ **前端服务**: 待启动

## 快速测试方案

### 方案1: 启动 MongoDB（推荐）

#### macOS 用户
```bash
# 使用 Homebrew 安装和启动 MongoDB
brew install mongodb-community
brew services start mongodb-community

# 验证 MongoDB 是否运行
lsof -i :27017
```

#### 使用 Docker（跨平台）
```bash
# 拉取并启动 MongoDB
docker run -d -p 27017:27017 --name mongodb mongo:latest

# 验证 MongoDB 是否运行
docker ps
```

#### 使用 MongoDB Atlas（云数据库，免费）
1. 访问 https://www.mongodb.com/cloud/atlas
2. 注册并创建免费集群
3. 获取连接字符串（类似：`mongodb+srv://user:password@cluster.mongodb.net/pmdf`）
4. 修改 `backend/.env` 文件：
   ```
   MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/pmdf
   ```

### 方案2: 测试前端界面（无需 MongoDB）

即使 MongoDB 未运行，您也可以测试前端界面：

1. **启动前端服务**：
```bash
cd frontend
npm run dev
```

2. **访问前端**：打开浏览器访问 http://localhost:3000

3. **可测试的功能**：
   - ✅ 登录页面 UI
   - ✅ 主布局和导航
   - ✅ 各页面布局
   - ✅ 表单和交互界面
   - ❌ 数据加载（需要后端 + MongoDB）

## 完整启动流程

### 步骤1: 启动 MongoDB

选择以下任一方式：

**方式A - Homebrew (macOS)**
```bash
brew install mongodb-community
brew services start mongodb-community
```

**方式B - Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**方式C - MongoDB Atlas**
1. 访问 https://www.mongodb.com/cloud/atlas
2. 创建免费集群
3. 获取连接字符串
4. 更新 `backend/.env` 中的 `MONGODB_URI`

### 步骤2: 验证 MongoDB

```bash
# 检查 MongoDB 是否在运行
lsof -i :27017

# 或使用 Docker
docker ps | grep mongodb
```

### 步骤3: 初始化数据库用户

```bash
npm run init-users
```

这将创建以下测试用户：
- `admin / admin123` (市场部经理)
- `channel_manager / manager123` (渠道经理)
- `partner1 / partner123` (渠道商)

### 步骤4: 启动后端服务

```bash
# 后端应该已经在运行（端口 5000）
# 如果没有运行，执行：
npm run dev
```

### 步骤5: 启动前端服务

```bash
cd frontend
npm run dev
```

### 步骤6: 访问系统

打开浏览器访问：http://localhost:3000

## 测试账号

| 角色 | 用户名 | 密码 | 权限 |
|------|--------|------|------|
| 市场部经理 | admin | admin123 | 创建年度规划、审批活动、查看所有数据 |
| 渠道经理 | channel_manager | manager123 | 创建季度规划、分配渠道商、管理活动 |
| 渠道商 | partner1 | partner123 | 提交活动申请、执行活动、上传反馈 |

## 功能测试清单

### 1. 用户认证
- [ ] 用户登录
- [ ] 用户登出
- [ ] 权限验证

### 2. 仪表盘
- [ ] 预算分配图表显示
- [ ] 活动状态统计
- [ ] KPI 指标展示
- [ ] 月度活动趋势图
- [ ] 商机转化漏斗

### 3. 活动计划
- [ ] 创建年度规划
- [ ] 创建季度规划
- [ ] 创建市场活动
- [ ] 编辑活动信息
- [ ] 分配渠道商
- [ ] 提交活动申请
- [ ] 审批活动

### 4. 活动执行
- [ ] 查看执行中的活动
- [ ] 创建执行记录
- [ ] 更新执行记录
- [ ] 上传活动文档
- [ ] 下载和删除文档

### 5. 活动反馈
- [ ] 查看已完成的活动
- [ ] 上传反馈文档
- [ ] 添加商机信息
- [ ] 完成活动

### 6. 商机跟进
- [ ] 创建商机
- [ ] 编辑商机
- [ ] 删除商机
- [ ] 查看商机详情
- [ ] 添加跟进记录
- [ ] 查看商机分析

## 常见问题

### Q1: MongoDB 连接失败
**错误**: `MongoDB connection error: connect ECONNREFUSED`

**解决方案**:
1. 确认 MongoDB 已启动
2. 检查端口 27017 是否被占用
3. 验证 `backend/.env` 中的 `MONGODB_URI` 配置

### Q2: 前端无法连接后端
**错误**: Network Error 或 404

**解决方案**:
1. 确认后端服务正在运行（端口 5000）
2. 检查 `frontend/.env` 中的 `VITE_API_URL` 配置
3. 确认没有防火墙阻止连接

### Q3: 端口被占用
**错误**: `Error: listen EADDRINUSE: address already in use`

**解决方案**:
```bash
# 查找占用端口的进程
lsof -i :5000  # 后端
lsof -i :3000  # 前端

# 终止进程
kill -9 <PID>

# 或修改配置文件中的端口
```

### Q4: 用户初始化失败
**错误**: TypeScript 编译错误

**解决方案**:
1. 确认 `backend/src/initUsers.ts` 中的导入路径正确
2. 重新安装依赖：`npm install`
3. 清理缓存：`rm -rf node_modules && npm install`

## 性能测试

### 1. 后端 API 测试

使用 curl 或 Postman 测试 API：

```bash
# 测试健康检查
curl http://localhost:5000/

# 测试登录
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 2. 前端性能测试

1. 打开浏览器开发者工具（F12）
2. 切换到 Performance 标签
3. 点击录制按钮
4. 执行一些操作
5. 停止录制并分析性能

## 调试技巧

### 后端调试

```bash
# 启动调试模式
NODE_ENV=development npm run dev

# 查看详细日志
DEBUG=* npm run dev
```

### 前端调试

1. 打开浏览器开发者工具
2. 切换到 Console 标签查看错误
3. 切换到 Network 标签查看 API 请求
4. 切换到 Application 标签查看本地存储

## 数据库管理

### 连接到 MongoDB

```bash
# 使用 mongosh
mongosh mongodb://localhost:27017/pmdf

# 或使用 mongo（旧版本）
mongo mongodb://localhost:27017/pmdf
```

### 常用命令

```javascript
// 查看所有数据库
show dbs

// 切换到 pmdf 数据库
use pmdf

// 查看所有集合
show collections

// 查询用户
db.users.find()

// 查询活动
db.marketactivities.find()

// 删除数据库
db.dropDatabase()
```

## 下一步

1. **启动 MongoDB** 并完成完整系统测试
2. **创建测试数据** 以验证所有功能
3. **进行性能测试** 确保系统满足需求
4. **进行安全测试** 验证权限控制
5. **准备部署** 到生产环境

## 联系支持

如遇到问题，请查看：
- [README.md](README.md) - 完整文档
- [QUICKSTART.md](QUICKSTART.md) - 快速启动指南
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - 项目结构说明

---

**提示**: 首次使用建议先启动 MongoDB，然后运行 `./start-all.sh` 脚本一键启动所有服务。