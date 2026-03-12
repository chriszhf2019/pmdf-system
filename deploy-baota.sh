#!/bin/bash

# PMDF 系统宝塔面板一键部署脚本
# 版本：1.0.0
# 更新时间：2026-03-11

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  PMDF 系统一键部署脚本${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# 检查是否为 root 用户
if [ "$EUID" -ne 0 ]; then
    echo -e "${RED}错误：请使用 root 用户执行此脚本${NC}"
    exit 1
fi

# 配置变量
WEB_ROOT="/www/wwwroot"
PROJECT_NAME="pmdf"
BACKEND_PORT=5002
FRONTEND_PORT=5173

echo -e "${GREEN}✓${NC} 开始部署 PMDF 系统..."
echo ""

# 步骤 1：检查环境
echo -e "${YELLOW}[步骤 1/8]${NC} 检查系统环境..."
echo -e "${BLUE}----------------------------------------${NC}"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗${NC} Node.js 未安装"
    echo -e "${YELLOW}正在安装 Node.js...${NC}"
    
    # 检测系统类型
    if [ -f /etc/redhat-release ]; then
        yum install -y nodejs npm
    elif [ -f /etc/debian_version ]; then
        apt-get update
        apt-get install -y nodejs npm
    else
        echo -e "${RED}✗${NC} 无法检测系统类型"
        exit 1
    fi
    
    echo -e "${GREEN}✓${NC} Node.js 安装完成"
else
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✓${NC} Node.js 已安装 (版本: $NODE_VERSION)"
fi

echo ""

# 步骤 2：安装 PM2（如果未安装）
echo -e "${YELLOW}[步骤 2/8]${NC} 检查 PM2..."
echo -e "${BLUE}----------------------------------------${NC}"

if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}正在安装 PM2...${NC}"
    npm install -g pm2
    echo -e "${GREEN}✓${NC} PM2 安装完成"
else
    echo -e "${GREEN}✓${NC} PM2 已安装"
fi

echo ""

# 步骤 3：创建项目目录
echo -e "${YELLOW}[步骤 3/8]${NC} 创建项目目录..."
echo -e "${BLUE}----------------------------------------${NC}"

mkdir -p "$WEB_ROOT/$PROJECT_NAME"
echo -e "${GREEN}✓${NC} 项目目录创建完成: $WEB_ROOT/$PROJECT_NAME"

echo ""

# 步骤 4：上传后端代码
echo -e "${YELLOW}[步骤 4/8]${NC} 上传后端代码..."
echo -e "${BLUE}----------------------------------------${NC}"

# 检查后端目录是否存在
if [ ! -d "$WEB_ROOT/$PROJECT_NAME/backend" ]; then
    echo -e "${RED}✗${NC} 后端目录不存在"
    echo -e "${YELLOW}请手动上传后端代码到: $WEB_ROOT/$PROJECT_NAME/backend${NC}"
    echo -e "${YELLOW}或确保当前目录包含 backend 文件夹${NC}"
else
    echo -e "${GREEN}✓${NC} 后端目录已存在"
fi

echo ""

# 步骤 5：上传前端代码
echo -e "${YELLOW}[步骤 5/8]${NC} 上传前端代码..."
echo -e "${BLUE}----------------------------------------${NC}"

# 检查前端目录是否存在
if [ ! -d "$WEB_ROOT/$PROJECT_NAME/frontend" ]; then
    echo -e "${RED}✗${NC} 前端目录不存在"
    echo -e "${YELLOW}请手动上传前端代码到: $WEB_ROOT/$PROJECT_NAME/frontend${NC}"
    echo -e "${YELLOW}或确保当前目录包含 frontend 文件夹${NC}"
else
    echo -e "${GREEN}✓${NC} 前端目录已存在"
fi

echo ""

# 步骤 6：安装后端依赖
echo -e "${YELLOW}[步骤 6/8]${NC} 安装后端依赖..."
echo -e "${BLUE}----------------------------------------${NC}"

cd "$WEB_ROOT/$PROJECT_NAME/backend" || exit 1

if [ -f "package.json" ]; then
    echo -e "${YELLOW}正在安装依赖...${NC}"
    npm install --production
    echo -e "${GREEN}✓${NC} 后端依赖安装完成"
else
    echo -e "${RED}✗${NC} package.json 不存在"
    exit 1
fi

echo ""

# 步骤 7：安装前端依赖
echo -e "${YELLOW}[步骤 7/8]${NC} 安装前端依赖..."
echo -e "${BLUE}----------------------------------------${NC}"

cd "$WEB_ROOT/$PROJECT_NAME/frontend" || exit 1

if [ -f "package.json" ]; then
    echo -e "${YELLOW}正在安装依赖...${NC}"
    npm install --production
    echo -e "${GREEN}✓${NC} 前端依赖安装完成"
else
    echo -e "${RED}✗${NC} package.json 不存在"
    exit 1
fi

echo ""

# 步骤 8：创建环境变量文件
echo -e "${YELLOW}[步骤 8/8]${NC} 创建环境变量文件..."
echo -e "${BLUE}----------------------------------------${NC}"

cd "$WEB_ROOT/$PROJECT_NAME/backend" || exit 1

# 生成强随机 JWT_SECRET
JWT_SECRET=$(openssl rand -hex 32)

cat > .env <<EOF
PORT=$BACKEND_PORT
MONGODB_URI=mongodb://localhost:27017/$PROJECT_NAME
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=$JWT_SECRET
NODE_ENV=production
EOF

echo -e "${GREEN}✓${NC} 环境变量文件创建完成"
echo -e "${YELLOW}⚠${NC} 请修改 .env 文件中的数据库连接字符串和 Supabase 密钥${NC}"

echo ""

# 步骤 9：构建后端
echo -e "${YELLOW}[步骤 9/8]${NC} 构建后端..."
echo -e "${BLUE}----------------------------------------${NC}"

npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} 后端构建完成"
else
    echo -e "${RED}✗${NC} 后端构建失败"
    exit 1
fi

echo ""

# 步骤 10：构建前端
echo -e "${YELLOW}[步骤 10/8]${NC} 构建前端..."
echo -e "${BLUE}----------------------------------------${NC}"

cd "$WEB_ROOT/$PROJECT_NAME/frontend" || exit 1

npm run build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} 前端构建完成"
else
    echo -e "${RED}✗${NC} 前端构建失败"
    exit 1
fi

echo ""

# 步骤 11：创建 PM2 生态系统配置
echo -e "${YELLOW}[步骤 11/8]${NC} 创建 PM2 生态系统配置..."
echo -e "${BLUE}----------------------------------------${NC}"

cd "$WEB_ROOT/$PROJECT_NAME" || exit 1

# 后端配置
cat > ecosystem.backend.config.js <<EOF
module.exports = {
  apps: [{
    name: '$PROJECT_NAME-backend',
    script: 'backend/dist/server.js',
    cwd: '$WEB_ROOT/$PROJECT_NAME/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: '$BACKEND_PORT'
    }
  }]
};
EOF

# 前端配置
cat > ecosystem.frontend.config.js <<EOF
module.exports = {
  apps: [{
    name: '$PROJECT_NAME-frontend',
    script: 'node_modules/.bin/vite',
    cwd: '$WEB_ROOT/$PROJECT_NAME/frontend',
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

echo -e "${GREEN}✓${NC} PM2 配置文件创建完成"

echo ""

# 步骤 12：创建 Nginx 配置
echo -e "${YELLOW}[步骤 12/8]${NC} 创建 Nginx 配置..."
echo -e "${BLUE}----------------------------------------${NC}"

NGINX_CONF="/www/server/panel/vhost/$PROJECT_NAME.conf"

cat > "$NGINX_CONF" <<EOF
server {
    listen 80;
    server_name _;
    
    # 前端静态资源
    location / {
        root $WEB_ROOT/$PROJECT_NAME/frontend/dist;
        try_files \$uri /index.html;
        index index.html;
        
        # 静态资源缓存
        location ~ ^/(assets|images|css|js)/ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # 后端 API 代理
    location /api/ {
        proxy_pass http://localhost:$BACKEND_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        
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
EOF

echo -e "${GREEN}✓${NC} Nginx 配置文件创建完成"

echo ""

# 步骤 13：启动服务
echo -e "${YELLOW}[步骤 13/8]${NC} 启动服务..."
echo -e "${BLUE}----------------------------------------${NC}"

# 启动后端
pm2 start ecosystem.backend.config.js
pm2 save

# 启动前端
pm2 start ecosystem.frontend.config.js
pm2 save

# 重载 Nginx
nginx -s reload

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} 服务启动成功"
else
    echo -e "${RED}✗${NC} 服务启动失败"
    exit 1
fi

echo ""

# 步骤 14：显示部署信息
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  部署完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}系统信息：${NC}"
echo -e "  后端地址: http://localhost:$BACKEND_PORT"
echo -e "  前端地址: http://localhost:$FRONTEND_PORT"
echo -e "  项目目录: $WEB_ROOT/$PROJECT_NAME"
echo -e "  PM2 配置: ecosystem.backend.config.js, ecosystem.frontend.config.js"
echo -e "  Nginx 配置: $NGINX_CONF"
echo ""
echo -e "${YELLOW}重要提示：${NC}"
echo -e "  1. 请修改 backend/.env 文件中的数据库连接信息"
echo -e "  2. 请确保数据库服务已启动"
echo -e "  3. 请在宝塔面板中配置 SSL 证书"
echo -e "  4. 请在宝塔面板中配置防火墙规则"
echo ""
echo -e "${BLUE}常用命令：${NC}"
echo -e "  查看后端日志: pm2 logs $PROJECT_NAME-backend"
echo -e "  查看前端日志: pm2 logs $PROJECT_NAME-frontend"
echo -e "  重启后端: pm2 restart $PROJECT_NAME-backend"
echo -e "  重启前端: pm2 restart $PROJECT_NAME-frontend"
echo -e "  停止服务: pm2 stop $PROJECT_NAME-backend && pm2 stop $PROJECT_NAME-frontend"
echo -e "  重载 Nginx: nginx -s reload"
echo ""
echo -e "${GREEN}部署成功！${NC}"