# PMDF 系统宝塔一键部署使用说明

## 📋 脚本说明

本脚本将帮助您在宝塔面板上一键部署 PMDF 系统。

### 📁 脚本文件

- **文件名**：`deploy-baota.sh`
- **位置**：项目根目录
- **权限**：可执行（已设置）

### 🚀 使用方法

#### 方法一：在宝塔面板中执行（推荐）

1. **上传脚本**
   - 登录宝塔面板
   - 进入「文件」菜单
   - 上传 `deploy-baota.sh` 到服务器

2. **执行脚本**
   - 在宝塔「终端」中执行：
   ```bash
   bash deploy-baota.sh
   ```

3. **查看结果**
   - 脚本会自动完成所有部署步骤
   - 查看输出信息确认部署状态

#### 方法二：使用 SSH 连接

1. **上传脚本到服务器**
   ```bash
   scp deploy-baota.sh root@your-server-ip:/root/
   ```

2. **SSH 登录服务器**
   ```bash
   ssh root@your-server-ip
   ```

3. **执行脚本**
   ```bash
   cd /root
   bash deploy-baota.sh
   ```

### 📊 脚本功能

脚本会自动完成以下任务：

#### 环境检查
- ✅ 检查是否为 root 用户
- ✅ 检测系统类型（CentOS/Ubuntu）
- ✅ 检查 Node.js 是否已安装
- ✅ 检查 PM2 是否已安装

#### 环境准备
- ✅ 安装 Node.js（如果未安装）
- ✅ 安装 PM2（如果未安装）
- ✅ 创建项目目录

#### 代码部署
- ✅ 检查后端目录
- ✅ 检查前端目录
- ✅ 安装后端依赖
- ✅ 安装前端依赖

#### 配置生成
- ✅ 生成强随机 JWT_SECRET
- ✅ 创建 .env 环境变量文件
- ✅ 创建 PM2 生态系统配置文件

#### 项目构建
- ✅ 构建后端项目
- ✅ 构建前端项目

#### 服务配置
- ✅ 创建 Nginx 配置文件
- ✅ 配置反向代理
- ✅ 配置静态资源服务
- ✅ 配置 Gzip 压缩

#### 服务启动
- ✅ 启动后端服务（PM2）
- ✅ 启动前端服务（PM2）
- ✅ 重载 Nginx 配置

### ⚠️ 使用前准备

#### 1. 上传代码

确保以下目录结构：

```
/www/wwwroot/pmdf/
├── backend/          # 后端代码
│   ├── src/
│   ├── dist/          # 构建输出
│   ├── node_modules/   # 依赖
│   └── .env          # 环境变量
└── frontend/         # 前端代码
    ├── src/
    ├── dist/          # 构建输出
    └── node_modules/   # 依赖
```

#### 2. 修改配置

脚本执行后，需要手动修改以下配置：

**backend/.env 文件**：
```env
PORT=5002
MONGODB_URI=mongodb://localhost:27017/pmdf
# 或使用 Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-strong-random-secret-key
NODE_ENV=production
```

**重要**：
- 将 `mongodb://localhost:27017/pmdf` 改为实际的 MongoDB 连接字符串
- 或将 Supabase URL 和密钥改为实际的值
- `JWT_SECRET` 已由脚本自动生成强随机密钥

#### 3. 数据库准备

**MongoDB 用户**：
- 如果使用 MongoDB，需要创建用户：
  ```bash
  use admin
  db.createUser({
    user: "admin",
    pwd: "your-strong-password",
    roles: ["readWrite", "dbAdmin"]
  })
  ```

**PostgreSQL 用户**：
- 如果使用 Supabase，不需要本地配置

#### 4. 宝塔面板配置

**创建网站**：
- 域名：您的域名
- 根目录：`/www/wwwroot/pmdf`
- 数据库：选择 MongoDB 或 PostgreSQL
- PHP 版本：纯静态

**安装 Node.js**：
- 版本：18.x 或 20.x
- 使用版本管理器安装

**安装 PM2**：
- 使用软件商店安装 PM2
- 用于进程管理

**配置 Nginx**：
- 反向代理配置
- WebSocket 支持
- Gzip 压缩

### 🔄 部署后操作

#### 查看日志

```bash
# 查看后端日志
pm2 logs pmdf-backend

# 查看前端日志
pm2 logs pmdf-frontend

# 查看所有日志
pm2 logs
```

#### 重启服务

```bash
# 重启后端
pm2 restart pmdf-backend

# 重启前端
pm2 restart pmdf-frontend

# 重启 Nginx
nginx -s reload
```

#### 更新代码

```bash
cd /www/wwwroot/pmdf
git pull origin main

cd backend && npm install && npm run build
cd ../frontend && npm install && npm run build

pm2 restart pmdf-backend pmdf-frontend
```

### 📝 故障排查

#### 问题 1：脚本执行失败

**原因**：权限不足或系统不支持

**解决方案**：
```bash
# 添加执行权限
chmod +x deploy-baota.sh

# 使用 bash 执行
bash deploy-baota.sh
```

#### 问题 2：Node.js 安装失败

**原因**：网络问题或依赖冲突

**解决方案**：
```bash
# 手动安装 Node.js
# CentOS
yum install -y nodejs npm

# Ubuntu
apt-get update
apt-get install -y nodejs npm
```

#### 问题 3：依赖安装失败

**原因**：网络问题或 package.json 错误

**解决方案**：
```bash
# 手动安装依赖
cd /www/wwwroot/pmdf/backend
npm install

cd /www/wwwroot/pmdf/frontend
npm install
```

#### 问题 4：构建失败

**原因**：TypeScript 错误或依赖问题

**解决方案**：
```bash
# 检查错误日志
pm2 logs pmdf-backend

# 手动构建
cd /www/wwwroot/pmdf/backend
npm run build

cd /www/wwwroot/pmdf/frontend
npm run build
```

#### 问题 5：服务启动失败

**原因**：端口冲突或配置错误

**解决方案**：
```bash
# 检查端口占用
netstat -tlnp | grep 5002
netstat -tlnp | grep 5173

# 检查服务状态
pm2 status

# 检查 Nginx 配置
nginx -t

# 手动启动服务
cd /www/wwwroot/pmdf/backend
pm2 start ecosystem.backend.config.js

cd /www/wwwroot/pmdf/frontend
pm2 start ecosystem.frontend.config.js
```

#### 问题 6：无法访问网站

**原因**：Nginx 配置错误或防火墙阻止

**解决方案**：
```bash
# 检查 Nginx 状态
systemctl status nginx

# 检查防火墙
firewall-cmd --list-all

# 检查宝塔防火墙
# 在宝塔面板中查看防火墙规则

# 检查端口
telnet your-server-ip 80
telnet your-server-ip 443
```

### 🎯 部署验证

#### 检查服务状态

```bash
# 检查后端服务
curl http://localhost:5002/api/dashboard/stats

# 检查前端服务
curl http://localhost:5173

# 检查 Nginx
curl -I http://localhost
```

#### 检查日志

```bash
# 查看后端日志
tail -f /www/wwwroot/pmdf/backend/logs/application-*.log

# 查看 PM2 日志
pm2 logs pmdf-backend --lines 50
```

### 📞 技术支持

如果遇到无法解决的问题：

1. **宝塔官方文档**：https://www.bt.cn/bbs/
2. **Node.js 文档**：https://nodejs.org/docs/
3. **Nginx 文档**：https://nginx.org/en/docs/
4. **PM2 文档**：https://pm2.keymetrics.io/docs/

### 🔒 安全建议

1. **修改默认密码**
   - MongoDB 默认用户密码
   - PM2 默认密码
   - 宝塔面板密码

2. **启用防火墙**
   - 只开放必要端口（80, 443, 22）
   - 限制其他端口访问

3. **配置 SSL**
   - 使用 Let's Encrypt 免费证书
   - 启用强制 HTTPS

4. **定期备份**
   - 设置自动备份
   - 定期检查备份文件

5. **监控服务**
   - 配置告警通知
   - 定期查看日志

### 📚 相关文档

- 宝塔部署指南：[BAOTA_DEPLOYMENT.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/BAOTA_DEPLOYMENT.md)
- 部署脚本：[deploy-baota.sh](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/deploy-baota.sh)
- 安全加固报告：[SECURITY_IMPROVEMENTS.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/SECURITY_IMPROVEMENTS.md)
- 中优先级改进：[MEDIUM_PRIORITY_IMPROVEMENTS.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/MEDIUM_PRIORITY_IMPROVEMENTS.md)
- Supabase 启动指南：[SUPABASE_STARTUP.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/SUPABASE_STARTUP.md)
- 部署完成报告：[DEPLOYMENT_COMPLETE.md](file:///Users/haifangzhao/Documents/2025-app/pmdf0306/DEPLOYMENT_COMPLETE.md)

---

**使用说明版本**: 1.0.0
**最后更新时间**: 2026-03-11

## 🎉 开始部署

您现在可以：

1. **上传脚本到服务器**
2. **在宝塔面板中执行脚本**
3. **修改配置文件**
4. **准备数据库**
5. **开始使用系统**

祝您部署顺利！