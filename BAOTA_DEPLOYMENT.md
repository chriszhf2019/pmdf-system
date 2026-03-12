# PMDF 系统宝塔面板部署指南

## 📋 部署概述

本指南将帮助您使用宝塔面板部署 PMDF 系统（厂商对渠道市场活动的全生命周期管理系统）。

### 系统要求

- 服务器：Linux (CentOS 7+ / Ubuntu 18+)
- 宝塔面板：7.7.0 或更高版本
- Node.js：16.x 或更高版本
- 内存：至少 2GB RAM
- 硬盘：至少 20GB 可用空间
- 数据库：MongoDB 4.4+ 或 PostgreSQL 12+

## 🔧 宝塔面板配置

### 步骤 1：安装宝塔面板

如果尚未安装宝塔面板，请执行以下命令：

```bash
# CentOS
yum install -y wget && yum install -y screen && screen -S dm

# Ubuntu/Debian
wget -O install.sh https://download.bt.cn/install/install_6.0.sh && sudo bash install.sh ed8484bec
```

安装完成后，访问 `http://服务器IP:8888` 进行初始化配置。

### 步骤 2：安装 Node.js 环境

1. 登录宝塔面板
2. 进入「软件商店」→「运行环境」
3. 点击「Node.js 版本管理器」
4. 选择 Node.js 版本（推荐 18.x 或 20.x）
5. 点击「安装」或「切换版本」

### 步骤 3：安装数据库

#### 选项 A：使用 MongoDB（推荐）

1. 进入「软件商店」→「数据库」
2. 点击「MongoDB」
3. 选择版本（推荐 4.4 或 6.0）
4. 点击「安装」
5. 安装完成后，记录用户名和密码

#### 选项 B：使用 PostgreSQL（用于 Supabase）

1. 进入「软件商店」→「数据库」
2. 点击「PostgreSQL」
3. 选择版本（推荐 14 或 15）
4. 点击「安装」
5. 安装完成后，记录用户名和密码

### 步骤 4：创建网站

1. 进入「网站」菜单
2. 点击「添加站点」
3. 填写以下信息：
   - 域名：您的域名（或使用 IP）
   - 根目录：`/www/wwwroot/pmdf`
   - FTP：不创建
   - 数据库：选择 MongoDB 或 PostgreSQL
   - PHP 版本：纯静态（不使用 PHP）

4. 点击「提交」

## 📁 部署后端

### 步骤 1：上传后端代码

#### 方法 A：使用宝塔文件管理器

1. 进入「文件」菜单
2. 进入网站根目录：`/www/wwwroot/pmdf`
3. 上传后端文件：
   - 将 `backend` 目录下的所有文件上传到服务器
   - 或者上传压缩包（.zip 或 .tar.gz）后在服务器上解压

#### 方法 B：使用 Git（推荐）

1. 在宝塔中安装 Git：
   - 进入「软件商店」→「开发工具」
   - 点击「Git」→「安装」

2. 在网站根目录执行：
```bash
cd /www/wwwroot/pmdf
git clone https://github.com/your-repo.git .
# 或者
git pull origin main
```

### 步骤 2：安装后端依赖

1. 进入宝塔的「终端」
2. 切换到后端目录：
```bash
cd /www/wwwroot/pmdf/backend
```

3. 安装依赖：
```bash
npm install
```

### 步骤 3：配置环境变量

1. 在宝塔文件管理器中创建 `.env` 文件
2. 复制以下模板并修改：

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

**重要提示**：
- `JWT_SECRET` 必须使用强随机密钥
- 生产环境不要使用默认值
- 数据库连接字符串根据实际情况配置

### 步骤 4：构建后端

```bash
cd /www/wwwroot/pmdf/backend
npm run build
```

### 步骤 5：使用 PM2 管理后端进程

#### 方法 A：使用宝塔 PM2 管理

1. 进入宝塔「软件商店」→「PM2 管理器」
2. 点击「安装 PM2 管理器」

3. 添加 Node.js 应用：
   - 名称：pmdf-backend
   - 启动文件：`/www/wwwroot/pmdf/backend/dist/server.js`
   - 运行目录：`/www/wwwroot/pmdf/backend`
   - 端口：5002
   - 内存：512MB
   - CPU：1核

4. 点击「添加」并「启动」

#### 方法 B：手动使用 PM2

1. 在宝塔终端中安装 PM2：
```bash
npm install -g pm2
```

2. 创建 PM2 配置文件：
```bash
cd /www/wwwroot/pmdf/backend
cat > ecosystem.config.js <<EOF
module.exports = {
  apps: [{
    name: 'pmdf-backend',
    script: 'dist/server.js',
    cwd: '/www/wwwroot/pmdf/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 5002
    }
  }]
};
EOF
```

3. 启动应用：
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🌐 部署前端

### 步骤 1：上传前端代码

#### 方法 A：使用宝塔文件管理器

1. 进入网站根目录：`/www/wwwroot/pmdf/frontend`
2. 上传前端文件：
   - 将 `frontend` 目录下的所有文件上传到服务器
   - 或者上传压缩包后在服务器上解压

#### 方法 B：使用 Git（推荐）

```bash
cd /www/wwwroot/pmdf/frontend
git clone https://github.com/your-repo.git .
# 或者
git pull origin main
```

### 步骤 2：安装前端依赖

```bash
cd /www/wwwroot/pmdf/frontend
npm install
```

### 步骤 3：构建前端

```bash
npm run build
```

### 步骤 4：配置 Nginx 反向代理

#### 选项 A：宝塔面板配置（推荐）

1. 进入宝塔「网站」→「设置」
2. 点击「配置文件」
3. 添加以下 Nginx 配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 前端静态资源
    location / {
        root /www/wwwroot/pmdf/frontend/dist;
        try_files $uri $uri/ /index.html;
        index index.html;
        
        # 前端路由支持
        location ~ ^/(assets|images|css|js)/ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:5002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket 支持
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
    
    # 文件上传大小限制
    client_max_body_size 20M;
    
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss application/rss+xml font/truetype font/opentype image/svg+xml;
}
```

4. 点击「保存」并「重载配置」

#### 选项 B：手动配置 Nginx

1. 在宝塔终端中编辑 Nginx 配置：
```bash
nano /www/server/panel/vhost/nginx/your-domain.com.conf
```

2. 添加上述配置内容

3. 重载 Nginx：
```bash
nginx -s reload
```

### 步骤 5：使用 PM2 管理前端进程

#### 方法 A：使用宝塔 PM2 管理器

1. 进入宝塔「软件商店」→「PM2 管理器」
2. 添加 Node.js 应用：
   - 名称：pmdf-frontend
   - 启动文件：`/www/wwwroot/pmdf/frontend/node_modules/.bin/vite`
   - 运行目录：`/www/wwwroot/pmdf/frontend`
   - 端口：5173
   - 内存：256MB
   - CPU：1核

3. 点击「添加」并「启动」

#### 方法 B：手动使用 PM2

1. 创建 PM2 配置文件：
```bash
cd /www/wwwroot/pmdf/frontend
cat > ecosystem.config.js <<EOF
module.exports = {
  apps: [{
    name: 'pmdf-frontend',
    script: 'node_modules/.bin/vite',
    cwd: '/www/wwwroot/pmdf/frontend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '512M',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
EOF
```

2. 启动应用：
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🔒 安全配置

### SSL 证书配置

#### 方法 A：使用 Let's Encrypt（免费）

1. 进入宝塔「网站」→「设置」→「SSL」
2. 选择「Let's Encrypt」
3. 填写域名和邮箱
4. 点击「申请」
5. 等待证书签发
6. 启用「强制 HTTPS」

#### 方法 B：使用自有证书

1. 在宝塔「SSL」设置中上传证书文件
2. 上传 `.crt` 和 `.key` 文件
3. 启用 SSL

### 防火墙配置

1. 进入宝塔「安全」菜单
2. 配置防火墙规则：
   - 开放端口：80 (HTTP)
   - 开放端口：443 (HTTPS)
   - 开放端口：22 (SSH)
   - 限制其他端口访问

3. 启用防火墙

## 📊 数据库配置

### MongoDB 配置

1. 进入宝塔「数据库」→「MongoDB」
2. 点击「设置」
3. 配置以下内容：

```yaml
# 网络配置
bindIp: 127.0.0.1
port: 27017

# 安全配置
#auth: true
#username: admin
#password: your-strong-password

# 数据库配置
#database: pmdf

# 日志配置
#logpath: /var/log/mongodb/mongodb.log
```

4. 重启 MongoDB 服务

### PostgreSQL 配置（如果使用 Supabase）

如果使用 Supabase，不需要本地配置 PostgreSQL，直接使用云数据库。

## 🔄 更新部署

### 步骤 1：上传新代码

```bash
cd /www/wwwroot/pmdf
git pull origin main
```

### 步骤 2：安装依赖

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 步骤 3：构建项目

```bash
cd backend && npm run build
cd ../frontend && npm run build
```

### 步骤 4：重启服务

```bash
pm2 restart pmdf-backend
pm2 restart pmdf-frontend
```

## 📝 监控和日志

### 宝塔监控

1. 进入宝塔「监控」菜单
2. 配置以下监控项：
   - CPU 使用率
   - 内存使用率
   - 磁盘使用率
   - 网络流量
   - 进程状态

3. 设置告警阈值：
   - CPU > 80%
   - 内存 > 85%
   - 磁盘 > 90%
   - 进程异常退出

### 日志查看

1. 后端日志位置：
   - 应用日志：`/www/wwwroot/pmdf/backend/logs/`
   - PM2 日志：在宝塔 PM2 管理器中查看

2. 前端日志：
   - Vite 开发服务器日志
   - Nginx 访问日志：`/www/wwwlogs/nginx/`

## 🚨 故障排查

### 后端无法启动

**检查项**：
1. 端口是否被占用：`netstat -tlnp | grep 5002`
2. 数据库连接是否正常：检查 MongoDB/PostgreSQL 服务状态
3. 环境变量是否正确：检查 `.env` 文件
4. 依赖是否安装完成：检查 `node_modules` 目录

**解决方案**：
- 更改端口号
- 重启数据库服务
- 检查并修正环境变量
- 重新安装依赖

### 前端无法访问

**检查项**：
1. Nginx 配置是否正确：检查反向代理配置
2. 前端构建是否成功：检查 `dist` 目录
3. 端口是否正确：检查前端服务端口
4. 防火墙是否开放：检查端口 5173

**解决方案**：
- 修正 Nginx 配置
- 重新构建前端
- 检查并启动前端服务
- 开放防火墙端口

### 数据库连接失败

**检查项**：
1. 数据库服务是否运行：检查 MongoDB/PostgreSQL 进程
2. 连接字符串是否正确：检查 `.env` 文件
3. 网络连接是否正常：检查防火墙规则
4. 用户权限是否正确：检查数据库用户权限

**解决方案**：
- 重启数据库服务
- 修正连接字符串
- 检查防火墙规则
- 更新数据库用户权限

## 🎯 性能优化建议

### 后端优化

1. **启用 PM2 集群模式**：
   - 根据服务器配置多个实例
   - 提高并发处理能力

2. **配置 Node.js 内存限制**：
   - 在 PM2 中设置最大内存
   - 防止内存溢出

3. **启用 Nginx 缓存**：
   - 静态资源缓存
   - API 响应缓存

### 前端优化

1. **启用 CDN**：
   - 将静态资源托管到 CDN
   - 加速全球访问

2. **配置 Gzip 压缩**：
   - 在 Nginx 中启用 Gzip
   - 减少传输数据量

3. **使用 HTTP/2**：
   - 在宝塔中配置 Nginx 支持 HTTP/2
   - 提高并发性能

## 📚 备份策略

### 自动备份

1. 在宝塔「计划任务」中设置：
   - 每日自动备份网站文件
   - 每周自动备份数据库
   - 保留 30 天的备份

### 手动备份

```bash
# 备份网站文件
tar -czf pmdf-backup-$(date +%Y%m%d).tar.gz /www/wwwroot/pmdf

# 备份 MongoDB 数据
mongodump --db pmdf --out /backup/mongodb-$(date +%Y%m%d).bson

# 备份 PostgreSQL 数据
pg_dump -U postgres -d pmdf > /backup/postgresql-$(date +%Y%m%d).sql
```

## 🔐 安全加固

### 宝塔安全设置

1. **启用宝塔防火墙**：
   - 只开放必要端口
   - 启用 IP 白名单
   - 配置访问频率限制

2. **配置安全组**：
   - 限制服务器之间的网络访问
   - 只允许必要的通信

3. **定期更新**：
   - 及时更新宝塔面板
   - 更新系统软件
   - 更新 Node.js 版本

4. **监控安全日志**：
   - 定期检查宝塔安全日志
   - 监控异常访问行为
   - 及时响应安全告警

## 📞 常见问题

### Q1: PM2 进程频繁重启

**原因**：内存不足或代码错误

**解决方案**：
- 增加 PM2 内存限制
- 检查代码错误日志
- 优化内存使用

### Q2: Nginx 502 Bad Gateway

**原因**：后端服务未启动或崩溃

**解决方案**：
- 检查后端服务状态
- 重启后端服务
- 检查端口配置

### Q3: 数据库连接超时

**原因**：数据库负载过高或网络问题

**解决方案**：
- 优化数据库查询
- 增加连接超时时间
- 检查数据库性能

### Q4: 前端构建失败

**原因**：依赖冲突或 Node.js 版本不兼容

**解决方案**：
- 清除 `node_modules` 重新安装
- 检查 Node.js 版本兼容性
- 使用 `npm ci` 代替 `npm install`

## 📞 联系支持

如果遇到问题，可以通过以下方式获取帮助：

1. **宝塔官方文档**：https://www.bt.cn/bbs/
2. **Node.js 文档**：https://nodejs.org/docs/
3. **Nginx 文档**：https://nginx.org/en/docs/
4. **MongoDB 文档**：https://docs.mongodb.com/
5. **PM2 文档**：https://pm2.keymetrics.io/

---

**部署指南版本**: 1.0.0
**最后更新时间**: 2026-03-11
**适用系统**: PMDF 管理系统