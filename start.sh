#!/bin/bash

echo "======================================"
echo "  PMDF 管理系统 - 启动脚本"
echo "======================================"

# 检查 MongoDB 是否运行
echo "检查 MongoDB..."
if ! lsof -Pi :27017 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  MongoDB 未运行，请先启动 MongoDB"
    echo "   macOS: brew services start mongodb-community"
    echo "   Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest"
    exit 1
fi

echo "✓ MongoDB 正在运行"

# 检查依赖
echo ""
echo "检查依赖..."
if [ ! -d "node_modules" ]; then
    echo "安装后端依赖..."
    npm install
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "安装前端依赖..."
    cd frontend
    npm install
    cd ..
fi

echo "✓ 依赖已安装"

# 初始化用户
echo ""
echo "初始化数据库用户..."
npm run init-users

# 启动服务
echo ""
echo "======================================"
echo "  启动服务"
echo "======================================"
echo "后端服务: http://localhost:5000"
echo "前端服务: http://localhost:3000"
echo ""
echo "按 Ctrl+C 停止服务"
echo "======================================"

# 使用 concurrently 启动前后端
if ! command -v concurrently &> /dev/null; then
    echo "安装 concurrently..."
    npm install -D concurrently
fi

concurrently "npm run dev" "cd frontend && npm run dev"