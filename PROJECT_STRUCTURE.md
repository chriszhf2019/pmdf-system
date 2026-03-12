# PMDF 管理系统 - 项目结构说明

## 目录结构

```
pmdf0306/
├── backend/                    # 后端代码
│   ├── src/
│   │   ├── config/            # 配置文件
│   │   │   └── database.ts    # MongoDB 连接配置
│   │   ├── controllers/       # 控制器层
│   │   │   ├── authController.ts       # 认证控制器
│   │   │   ├── dashboardController.ts  # 仪表盘控制器
│   │   │   ├── activityController.ts   # 活动控制器
│   │   │   ├── executionController.ts # 执行控制器
│   │   │   └── leadController.ts      # 商机控制器
│   │   ├── middleware/        # 中间件
│   │   │   └── auth.ts        # 认证和授权中间件
│   │   ├── models/            # 数据模型
│   │   │   ├── User.ts                # 用户模型
│   │   │   ├── AnnualPlan.ts          # 年度规划模型
│   │   │   ├── QuarterlyPlan.ts       # 季度规划模型
│   │   │   ├── MarketActivity.ts      # 市场活动模型
│   │   │   ├── ActivityDocument.ts    # 活动文档模型
│   │   │   ├── ActivityExecution.ts   # 活动执行模型
│   │   │   ├── Lead.ts                # 商机模型
│   │   │   └── LeadFollowUp.ts        # 商机跟进模型
│   │   ├── routes/            # 路由层
│   │   │   ├── authRoutes.ts          # 认证路由
│   │   │   ├── dashboardRoutes.ts     # 仪表盘路由
│   │   │   ├── activityRoutes.ts     # 活动路由
│   │   │   ├── executionRoutes.ts     # 执行路由
│   │   │   └── leadRoutes.ts          # 商机路由
│   │   ├── server.ts          # 服务器入口
│   │   └── initUsers.ts       # 用户初始化脚本
│   ├── uploads/               # 上传文件存储目录
│   ├── .env                   # 环境变量配置
│   └── tsconfig.json          # TypeScript 配置
│
├── frontend/                   # 前端代码
│   ├── src/
│   │   ├── components/        # 可复用组件
│   │   │   └── MainLayout.tsx # 主布局组件
│   │   ├── pages/             # 页面组件
│   │   │   ├── Login.tsx              # 登录页面
│   │   │   ├── Dashboard.tsx          # 仪表盘页面
│   │   │   ├── ActivityPlanning.tsx   # 活动计划页面
│   │   │   ├── ActivityExecution.tsx  # 活动执行页面
│   │   │   ├── ActivityFeedback.tsx   # 活动反馈页面
│   │   │   └── LeadManagement.tsx     # 商机管理页面
│   │   ├── services/          # API 服务
│   │   │   └── api.ts         # API 调用封装
│   │   ├── types/             # TypeScript 类型定义
│   │   │   └── index.ts       # 类型定义
│   │   ├── utils/             # 工具函数
│   │   ├── App.tsx            # 应用根组件
│   │   ├── main.tsx           # 应用入口
│   │   └── index.css          # 全局样式
│   ├── public/                # 静态资源
│   ├── .env                   # 环境变量配置
│   ├── index.html             # HTML 模板
│   ├── package.json           # 前端依赖
│   ├── tsconfig.json          # TypeScript 配置
│   └── vite.config.ts         # Vite 配置
│
├── .gitignore                 # Git 忽略文件
├── package.json               # 项目依赖和脚本
├── README.md                  # 项目说明文档
├── QUICKSTART.md              # 快速启动指南
├── start.sh                   # 启动脚本
└── PROJECT_STRUCTURE.md       # 本文件
```

## 核心模块说明

### 1. 用户认证模块

**文件位置**: `backend/src/controllers/authController.ts`

**功能**:
- 用户注册
- 用户登录
- 获取用户信息
- JWT 令牌验证

**相关文件**:
- `backend/src/models/User.ts` - 用户数据模型
- `backend/src/middleware/auth.ts` - 认证中间件
- `backend/src/routes/authRoutes.ts` - 认证路由

### 2. 仪表盘模块

**文件位置**: 
- 后端: `backend/src/controllers/dashboardController.ts`
- 前端: `frontend/src/pages/Dashboard.tsx`

**功能**:
- 预算分配可视化
- 活动状态统计
- 商机转化分析
- KPI 指标展示

**技术栈**:
- 后端: MongoDB 聚合查询
- 前端: ECharts 图表库

### 3. 活动计划模块

**文件位置**:
- 后端: `backend/src/controllers/activityController.ts`
- 前端: `frontend/src/pages/ActivityPlanning.tsx`

**功能**:
- 年度规划创建和管理
- 季度规划创建和管理
- 市场活动创建和管理
- 渠道商指派
- 活动申请和审批

**数据模型**:
- `AnnualPlan` - 年度规划
- `QuarterlyPlan` - 季度规划
- `MarketActivity` - 市场活动

### 4. 活动执行模块

**文件位置**:
- 后端: `backend/src/controllers/executionController.ts`
- 前端: `frontend/src/pages/ActivityExecution.tsx`

**功能**:
- 活动执行记录
- 执行过程更新
- 文档上传
- 执行详情查看

**数据模型**:
- `ActivityExecution` - 活动执行记录
- `ActivityDocument` - 活动文档

### 5. 活动反馈模块

**文件位置**:
- 后端: `backend/src/controllers/executionController.ts`
- 前端: `frontend/src/pages/ActivityFeedback.tsx`

**功能**:
- 活动完成反馈
- 反馈文档上传
- 商机信息采集

### 6. 商机跟进模块

**文件位置**:
- 后端: `backend/src/controllers/leadController.ts`
- 前端: `frontend/src/pages/LeadManagement.tsx`

**功能**:
- 商机创建和管理
- 商机跟进记录
- 商机转化分析
- 商机阶段管理

**数据模型**:
- `Lead` - 商机信息
- `LeadFollowUp` - 商机跟进记录

## 数据库设计

### 用户表 (User)
```typescript
{
  username: string;        // 用户名
  password: string;        // 密码（加密）
  email: string;           // 邮箱
  name: string;           // 姓名
  phone?: string;          // 电话
  role: string;           // 角色
  department?: string;     // 部门
  region?: string;         // 区域
  isActive: boolean;       // 是否激活
}
```

### 年度规划表 (AnnualPlan)
```typescript
{
  year: number;                    // 年份
  totalBudget: number;             // 总预算
  marketGoals: string[];           // 市场目标
  strategicDirection: string;      // 战略方向
  status: string;                  // 状态
  createdBy: ObjectId;             // 创建人
}
```

### 季度规划表 (QuarterlyPlan)
```typescript
{
  annualPlanId: ObjectId;          // 年度规划ID
  year: number;                    // 年份
  quarter: number;                 // 季度
  totalBudget: number;             // 总预算
  monthlyBudgets: Array;           // 月度预算
  regionalBudgets: Array;          // 区域预算
  productBudgets: Array;           // 产品预算
  status: string;                  // 状态
  createdBy: ObjectId;             // 创建人
}
```

### 市场活动表 (MarketActivity)
```typescript
{
  name: string;                    // 活动名称
  type: string;                    // 活动类型
  description: string;             // 活动描述
  quarterlyPlanId: ObjectId;       // 季度规划ID
  year: number;                    // 年份
  quarter: number;                 // 季度
  region: string;                  // 区域
  product?: string;                // 产品
  budget: number;                  // 预算
  plannedStartDate: Date;           // 计划开始日期
  plannedEndDate: Date;            // 计划结束日期
  actualStartDate?: Date;          // 实际开始日期
  actualEndDate?: Date;            // 实际结束日期
  location?: string;               // 地点
  assignedChannelPartner?: ObjectId; // 分配的渠道商
  applicantChannelPartner?: ObjectId; // 申请的渠道商
  status: string;                   // 状态
  approvalStatus?: string;          // 审批状态
  approvedBy?: ObjectId;            // 审批人
  approvedAt?: Date;               // 审批时间
  rejectionReason?: string;        // 拒绝原因
  createdBy: ObjectId;             // 创建人
}
```

### 商机表 (Lead)
```typescript
{
  activityId: ObjectId;            // 活动ID
  customerName: string;            // 客户名称
  companyName: string;            // 公司名称
  contactPerson: string;           // 联系人
  phone: string;                   // 电话
  email: string;                   // 邮箱
  position?: string;               // 职位
  industry?: string;               // 行业
  region?: string;                 // 区域
  estimatedValue: number;          // 预估价值
  probability: number;             // 成交概率
  stage: string;                   // 阶段
  priority: string;                // 优先级
  source: string;                   // 来源
  notes?: string;                   // 备注
  assignedTo?: ObjectId;            // 分配给
  createdBy: ObjectId;             // 创建人
}
```

## API 路由结构

```
/api
├── /auth
│   ├── POST /register          # 用户注册
│   ├── POST /login             # 用户登录
│   └── GET  /profile           # 获取用户信息
│
├── /dashboard
│   └── GET  /                  # 获取仪表盘数据
│
├── /activities
│   ├── /annual-plans
│   │   ├── POST /              # 创建年度规划
│   │   └── GET  /              # 获取年度规划列表
│   ├── /quarterly-plans
│   │   ├── POST /              # 创建季度规划
│   │   └── GET  /              # 获取季度规划列表
│   ├── /activities
│   │   ├── POST /              # 创建活动
│   │   ├── GET  /              # 获取活动列表
│   │   ├── GET  /:id           # 获取活动详情
│   │   ├── PUT  /:id           # 更新活动
│   │   ├── PUT  /:id/assign    # 分配渠道商
│   │   ├── PUT  /:id/apply     # 提交申请
│   │   ├── PUT  /:id/approve   # 审批活动
│   │   ├── PUT  /:id/start     # 开始活动
│   │   └── PUT  /:id/complete  # 完成活动
│
├── /execution
│   ├── /executions
│   │   ├── POST /              # 创建执行记录
│   │   ├── GET  /:activityId   # 获取执行记录
│   │   └── PUT  /:activityId   # 更新执行记录
│   └── /documents
│       ├── POST /              # 上传文档
│       ├── GET  /:activityId   # 获取文档列表
│       └── DELETE /:id         # 删除文档
│
└── /leads
    ├── /leads
    │   ├── POST /              # 创建商机
    │   ├── GET  /              # 获取商机列表
    │   ├── GET  /:id           # 获取商机详情
    │   ├── PUT  /:id           # 更新商机
    │   └── DELETE /:id         # 删除商机
    ├── /follow-ups
    │   ├── POST /              # 创建跟进记录
    │   └── GET  /              # 获取跟进记录列表
    └── /analytics
        └── GET  /              # 获取商机分析数据
```

## 权限控制

### 角色定义

1. **MARKETING_MANAGER (市场部经理)**
   - 创建年度规划
   - 审批活动申请
   - 查看所有数据
   - 管理用户

2. **CHANNEL_MANAGER (渠道经理)**
   - 创建季度规划
   - 分配渠道商
   - 管理活动
   - 查看相关数据

3. **CHANNEL_PARTNER (渠道商)**
   - 查看分配的活动
   - 提交活动申请
   - 执行活动
   - 上传反馈和商机

### 权限实现

权限控制通过 `backend/src/middleware/auth.ts` 中的 `authorize` 中间件实现：

```typescript
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      res.status(403).json({ message: 'Not authorized' });
      return;
    }
    next();
  };
};
```

使用示例：
```typescript
router.post('/annual-plans', auth, authorize('MARKETING_MANAGER'), createAnnualPlan);
```

## 开发规范

### 代码风格

- 使用 TypeScript 编写
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 添加必要的注释

### 命名规范

- 文件名: PascalCase (如 `UserController.ts`)
- 组件名: PascalCase (如 `Dashboard.tsx`)
- 函数名: camelCase (如 `getUserById`)
- 常量名: UPPER_SNAKE_CASE (如 `API_BASE_URL`)

### Git 提交规范

```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具链相关
```

## 扩展建议

### 功能扩展

1. **消息通知**
   - 邮件通知
   - 短信通知
   - 站内消息

2. **报表导出**
   - Excel 导出
   - PDF 导出

3. **数据分析**
   - 更多的图表类型
   - 数据预测
   - 趋势分析

4. **移动端适配**
   - 响应式设计
   - 移动端专用界面

### 技术优化

1. **性能优化**
   - 数据库索引优化
   - 缓存机制
   - 代码分割

2. **安全增强**
   - HTTPS
   - CSRF 防护
   - 速率限制

3. **测试覆盖**
   - 单元测试
   - 集成测试
   - E2E 测试

4. **CI/CD**
   - 自动化构建
   - 自动化部署
   - 代码质量检查