# PMDF 管理系统

厂商对渠道市场活动的全生命周期管理系统

## 功能模块

### 1. 首页仪表盘模块
- 年度及季度预算分配的可视化图表
- 市场活动执行综合情况展示
- 关键绩效指标(KPI)汇总展示

### 2. 市场活动计划模块
- 年度总规划功能
- 季度分配管理
- 渠道商指派功能
- 渠道商申请功能
- 活动进程跟踪

### 3. 市场活动执行模块
- 活动详情完善功能
- 执行过程记录

### 4. 市场活动结束反馈模块
- 执行情况汇报功能
- 成果资料上传
- 商机信息采集

### 5. 市场活动商机跟进模块
- 商机信息管理
- 跟进流程管理
- 转化情况分析

## 技术栈

### 后端
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT 认证
- Multer 文件上传

### 前端
- React 18
- TypeScript
- Vite
- Ant Design
- React Router
- ECharts
- Axios

## 安装和运行

### 前置要求
- Node.js 18+
- MongoDB 5+

### 后端启动

1. 安装依赖
```bash
npm install
```

2. 配置环境变量
复制 `backend/.env` 文件并根据需要修改配置

3. 启动开发服务器
```bash
npm run dev
```

后端服务将在 http://localhost:5000 运行

### 前端启动

1. 进入前端目录
```bash
cd frontend
```

2. 安装依赖
```bash
npm install
```

3. 启动开发服务器
```bash
npm run dev
```

前端服务将在 http://localhost:3000 运行

## 用户角色

系统支持三种用户角色：

1. **市场部经理 (MARKETING_MANAGER)**
   - 创建年度规划
   - 审批活动申请
   - 查看所有数据

2. **渠道经理 (CHANNEL_MANAGER)**
   - 创建季度规划
   - 分配渠道商
   - 管理活动

3. **渠道商 (CHANNEL_PARTNER)**
   - 提交活动申请
   - 执行活动
   - 上传反馈和商机

## 业务流程

1. 厂商市场部经理制定年度总体规划
2. 渠道经理根据年度规划进行季度渠道活动规划
3. 渠道商基于季度规划提交活动申请
4. 市场经理对渠道商的活动申请进行审批
5. 审批通过后进入活动执行阶段
6. 活动结束后由渠道商提交活动反馈
7. 系统记录并管理活动产生的商机跟进

## API 文档

### 认证相关
- POST /api/auth/register - 用户注册
- POST /api/auth/login - 用户登录
- GET /api/auth/profile - 获取用户信息

### 仪表盘
- GET /api/dashboard - 获取仪表盘数据

### 活动管理
- POST /api/activities/annual-plans - 创建年度规划
- GET /api/activities/annual-plans - 获取年度规划列表
- POST /api/activities/quarterly-plans - 创建季度规划
- GET /api/activities/quarterly-plans - 获取季度规划列表
- POST /api/activities/activities - 创建活动
- GET /api/activities/activities - 获取活动列表
- GET /api/activities/activities/:id - 获取活动详情
- PUT /api/activities/activities/:id - 更新活动
- PUT /api/activities/activities/:id/assign - 分配渠道商
- PUT /api/activities/activities/:id/apply - 提交申请
- PUT /api/activities/activities/:id/approve - 审批活动
- PUT /api/activities/activities/:id/start - 开始活动
- PUT /api/activities/activities/:id/complete - 完成活动

### 执行管理
- POST /api/execution/executions - 创建执行记录
- GET /api/execution/executions/:activityId - 获取执行记录
- PUT /api/execution/executions/:activityId - 更新执行记录
- POST /api/execution/documents - 上传文档
- GET /api/execution/documents/:activityId - 获取文档列表
- DELETE /api/execution/documents/:id - 删除文档

### 商机管理
- POST /api/leads/leads - 创建商机
- GET /api/leads/leads - 获取商机列表
- GET /api/leads/leads/:id - 获取商机详情
- PUT /api/leads/leads/:id - 更新商机
- DELETE /api/leads/leads/:id - 删除商机
- POST /api/leads/follow-ups - 创建跟进记录
- GET /api/leads/follow-ups - 获取跟进记录列表
- GET /api/leads/analytics - 获取商机分析数据

## 开发说明

### 项目结构

```
pmdf0306/
├── backend/
│   ├── src/
│   │   ├── config/       # 配置文件
│   │   ├── controllers/  # 控制器
│   │   ├── middleware/   # 中间件
│   │   ├── models/       # 数据模型
│   │   ├── routes/       # 路由
│   │   └── server.ts     # 服务器入口
│   ├── uploads/          # 上传文件存储
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/   # 组件
│   │   ├── pages/        # 页面
│   │   ├── services/     # API服务
│   │   ├── types/        # 类型定义
│   │   └── utils/        # 工具函数
│   └── vite.config.ts
└── package.json
```

## 许可证

ISC