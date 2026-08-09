# 日记本 📝 - Log Record App

一个简约而不简单的日记应用，专为年轻人设计。

## ✨ 功能特性

- **用户认证**: 完整的注册、登录系统
- **日记管理**: 创建、查看、编辑、删除日记
- **分类系统**: 自定义分类，组织你的日记
- **心情记录**: 用表情符号记录每天的心情
- **收藏功能**: 标记重要的日记
- **搜索过滤**: 快速找到你需要的内容
- **响应式设计**: 完美适配各种设备
- **优雅动画**: 流畅的用户体验

## 🚀 技术栈

- **前端**: Next.js 16 (App Router), React 19, TypeScript
- **样式**: Tailwind CSS 4
- **后端**: Next.js API Routes
- **数据库**: PostgreSQL + Drizzle ORM
- **认证**: NextAuth.js
- **图标**: Lucide React
- **日期**: date-fns

## 📦 快速开始

### 演示账号

- 邮箱: `demo@example.com`
- 密码: `demo123`

### 本地开发

1. 克隆项目
```bash
git clone <your-repo>
cd <your-project>
```

2. 安装依赖
```bash
npm install
```

3. 配置环境变量
```bash
cp .env.example .env
# 编辑 .env 文件，设置数据库连接
```

4. 推送数据库架构
```bash
npx drizzle-kit push
```

5. 种子数据（可选）
```bash
curl -X POST http://localhost:3000/api/seed
```

6. 启动开发服务器
```bash
npm run dev
```

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── auth/         # 认证相关
│   │   ├── logs/         # 日记 CRUD
│   │   ├── categories/   # 分类管理
│   │   └── seed/         # 数据种子
│   ├── auth/             # 登录/注册页面
│   └── dashboard/        # 主应用界面
│       ├── logs/         # 日记列表和详情
│       ├── favorites/    # 收藏的日记
│       ├── categories/   # 分类管理
│       └── new/          # 新建日记
├── components/           # React 组件
│   ├── Sidebar.tsx      # 侧边栏导航
│   └── Providers.tsx    # 全局 Provider
├── db/                   # 数据库
│   ├── index.ts         # 数据库连接
│   └── schema.ts        # 数据表定义
├── lib/                  # 工具函数
│   └── auth.ts          # 认证配置
└── types/               # TypeScript 类型定义
```

## 🎨 功能截图

### 主要功能

1. **首页**: 欢迎页面，展示应用特性
2. **登录/注册**: 安全的用户认证
3. **仪表盘**: 统计数据和最近日记
4. **所有日记**: 网格布局展示所有日记，支持搜索和过滤
5. **新建日记**: 选择心情、分类，编写内容
6. **日记详情**: 查看、编辑、删除日记
7. **收藏**: 管理重要的日记
8. **分类管理**: 创建自定义分类

### UI 特性

- ✅ 简约现代的设计
- ✅ 流畅的页面过渡
- ✅ 空状态提示
- ✅ 加载状态动画
- ✅ 乐观更新
- ✅ 响应式布局
- ✅ 深色模式友好的配色

## 🔒 安全特性

- 密码使用 bcryptjs 加密
- JWT 会话管理
- 基于中间件的路由保护
- SQL 注入防护（Drizzle ORM）
- CSRF 保护（NextAuth）

## 📊 数据模型

### Users（用户）
- id, email, name, password, avatar, timestamps

### Categories（分类）
- id, name, icon, color, userId, createdAt

### LogEntries（日记）
- id, title, content, mood, categoryId, userId, isFavorite, timestamps

## 🎯 API 端点

### 认证
- `POST /api/auth/signup` - 注册
- `POST /api/auth/[...nextauth]` - NextAuth 路由

### 日记
- `GET /api/logs` - 获取所有日记
- `POST /api/logs` - 创建日记
- `GET /api/logs/[id]` - 获取单个日记
- `PATCH /api/logs/[id]` - 更新日记
- `DELETE /api/logs/[id]` - 删除日记

### 分类
- `GET /api/categories` - 获取所有分类
- `POST /api/categories` - 创建分类

## 🌟 未来计划

- [ ] 标签系统
- [ ] 图片上传
- [ ] 导出日记
- [ ] 日记统计图表
- [ ] 情绪分析
- [ ] 提醒功能
- [ ] 主题切换
- [ ] 多语言支持

## 📄 许可证

MIT License

## 🙏 致谢

感谢所有开源项目的贡献者！
