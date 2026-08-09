# 部署指南

## Docker Compose（推荐）
```bash
export NEXTAUTH_SECRET=$(openssl rand -base64 32)
export NEXTAUTH_URL=http://localhost:3000
docker-compose up -d
# 访问 http://localhost:3000
```

## Vercel
```bash
npm i -g vercel
vercel --prod
# 在 Dashboard 设置 DATABASE_URL / NEXTAUTH_SECRET / NEXTAUTH_URL
```

## Railway / Render
连接 GitHub 仓库，添加 PostgreSQL 和环境变量即可。
