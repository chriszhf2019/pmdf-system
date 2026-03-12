# PMDF 管理系统 - 快速启动指南

## 环境准备

1. **安装 MongoDB**
   - macOS: `brew install mongodb-community`
   - 启动 MongoDB: `brew services start mongodb-community`
   - 或使用 Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`

2. **安装 Node.js**
   - 确保已安装 Node.js 18 或更高版本
   - 检查版本: `node --version`

## 快速启动

### 1. 安装依赖

```bash
# 安装后端依赖
npm install

# 安装前端依赖
cd frontend
npm install
cd ..
```

### 2. 配置环境变量

后端配置文件 `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pmdf
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
```

前端配置文件 `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. 初始化数据库和用户

```bash
# 确保 MongoDB 正在运行
# 创建初始用户
npm run init-users
```

这将创建以下测试用户：

| 用户名 | 密码 | 角色 | 说明 |
|--------|------|------|------|
| admin | admin123 | 市场部经理 | 可以创建年度规划、审批活动 |
| channel_manager | manager123 | 渠道经理 | 可以创建季度规划、分配渠道商 |
| partner1 | partner123 | 渠道商 | 可以提交活动申请、执行活动 |

### 4. 启动服务

**方式一：分别启动（开发模式）**

终端1 - 启动后端:
```bash
npm run dev
```

终端2 - 启动前端:
```bash
cd frontend
npm run dev
```

**方式二：使用 concurrently 同时启动**

首先安装 concurrently:
```bash
npm install -D concurrently
```

然后在 package.json 中添加:
```json
"dev:all": "concurrently \"npm run dev\" \"cd frontend && npm run dev\""
```

启动:
```bash
npm run dev:all
```

### 5. 访问系统

- 前端地址: http://localhost:3000
- 后端 API: http://localhost:5000

## 使用流程

### 市场部经理 (admin / admin123)

1. 登录系统
2. 创建年度规划
3. 审批渠道商的活动申请
4. 查看仪表盘数据

### 渠道经理 (channel_manager / manager123)

1. 登录系统
2. 创建季度规划
3. 分配渠道商到活动
4. 管理活动执行

### 渠道商 (partner1 / partner123)

1. 登录系统
2. 查看分配的活动
3. 提交活动申请
4. 执行活动并上传反馈
5. 添加商机信息

## 常见问题

### MongoDB 连接失败

检查 MongoDB 是否正在运行:
```bash
# macOS
brew services list | grep mongodb

# 或检查端口
lsof -i :27017
```

### 端口被占用

如果 5000 或 3000 端口被占用，可以修改配置文件中的端口号。

### 前端无法连接后端

确保后端服务正在运行，并检查 `frontend/.env` 中的 `VITE_API_URL` 配置是否正确。

## 开发说明

### 后端开发

- 后端代码位于 `backend/src/` 目录
- 使用 TypeScript 编写
- API 路由定义在 `backend/src/routes/` 目录
- 数据模型定义在 `backend/src/models/` 目录

### 前端开发

- 前端代码位于 `frontend/src/` 目录
- 使用 React + TypeScript
- 页面组件位于 `frontend/src/pages/` 目录
- API 服务定义在 `frontend/src/services/` 目录

### 数据库重置

如需重置数据库:
```bash
# 连接到 MongoDB
mongosh

# 删除数据库
use pmdf
db.dropDatabase()

# 退出
exit

# 重新初始化用户
npm run init-users
```

## 生产部署

### 后端部署

1. 构建后端:
```bash
npm run build
```

2. 使用 PM2 启动:
```bash
npm install -g pm2
pm2 start backend/dist/server.js --name pmdf-api
```

### 前端部署

1. 构建前端:
```bash
cd frontend
npm run build
```

2. 将 `frontend/dist` 目录部署到 Web 服务器

## 技术支持

如有问题，请查看:
- README.md - 完整文档
- 代码注释 - 详细说明
- API 文档 - 接口说明