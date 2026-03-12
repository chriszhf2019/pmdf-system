#!/bin/bash

echo "======================================"
echo "  PMDF 管理系统 - 一键启动脚本"
echo "======================================"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 MongoDB
echo ""
echo "检查 MongoDB..."
if ! lsof -Pi :27017 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo -e "${RED}⚠️  MongoDB 未运行${NC}"
    echo ""
    echo "请选择以下方式之一启动 MongoDB："
    echo ""
    echo "方式1 - 使用 Homebrew (macOS):"
    echo "  brew services start mongodb-community"
    echo ""
    echo "方式2 - 使用 Docker:"
    echo "  docker run -d -p 27017:27017 --name mongodb mongo:latest"
    echo ""
    echo "方式3 - 使用 MongoDB Atlas (云数据库):"
    echo "  1. 访问 https://www.mongodb.com/cloud/atlas"
    echo "  2. 创建免费集群"
    echo "  3. 获取连接字符串"
    echo "  4. 修改 backend/.env 中的 MONGODB_URI"
    echo ""
    echo "方式4 - 本地安装 MongoDB:"
    echo "  macOS: brew install mongodb-community"
    echo "  Ubuntu: sudo apt-get install mongodb"
    echo "  Windows: 从 https://www.mongodb.com/try/download/community 下载安装"
    echo ""
    read -p "MongoDB 已启动？(y/n): " mongo_ready
    if [ "$mongo_ready" != "y" ]; then
        echo -e "${RED}请先启动 MongoDB 后再运行此脚本${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ MongoDB 正在运行${NC}"
fi

# 检查依赖
echo ""
echo "检查依赖..."
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}安装后端依赖...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}后端依赖安装失败${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ 后端依赖已安装${NC}"
fi

if [ ! -d "frontend/node_modules" ]; then
    echo -e "${YELLOW}安装前端依赖...${NC}"
    cd frontend
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}前端依赖安装失败${NC}"
        exit 1
    fi
    cd ..
    echo -e "${GREEN}✓ 前端依赖已安装${NC}"
fi

echo -e "${GREEN}✓ 依赖已安装${NC}"

# 初始化用户
echo ""
echo "初始化数据库用户..."
npm run init-users
if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  用户初始化失败，可能用户已存在${NC}"
fi

# 启动服务
echo ""
echo "======================================"
echo "  启动服务"
echo "======================================"
echo -e "${GREEN}后端服务:${NC} http://localhost:5000"
echo -e "${GREEN}前端服务:${NC} http://localhost:3000"
echo ""
echo -e "${YELLOW}测试账号:${NC}"
echo "  市场部经理: admin / admin123"
echo "  渠道经理: channel_manager / manager123"
echo "  渠道商: partner1 / partner123"
echo ""
echo -e "${YELLOW}按 Ctrl+C 停止服务${NC}"
echo "======================================"

# 检查是否安装了 concurrently
if ! command -v concurrently &> /dev/null; then
    echo "安装 concurrently..."
    npm install -D concurrently
fi

# 启动前后端
concurrently "npm run dev" "cd frontend && npm run dev"