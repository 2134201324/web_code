import { db } from "../src/db";
import { users, categories, logEntries } from "../src/db/schema";
import bcrypt from "bcryptjs";
import { sql } from "drizzle-orm";

async function seed() {
  try {
    console.log("🌱 Seeding database...");

    // Clear existing data
    await db.delete(logEntries);
    await db.delete(categories);
    await db.delete(users);

    // Reset sequences
    await db.execute(sql`ALTER SEQUENCE users_id_seq RESTART WITH 1`);
    await db.execute(sql`ALTER SEQUENCE categories_id_seq RESTART WITH 1`);
    await db.execute(sql`ALTER SEQUENCE log_entries_id_seq RESTART WITH 1`);

    // Create demo user
    const hashedPassword = await bcrypt.hash("demo123", 10);
    const demoUser = await db
      .insert(users)
      .values({
        email: "demo@example.com",
        password: hashedPassword,
        name: "小明",
        avatar: null,
      })
      .returning();

    const userId = demoUser[0].id;
    console.log("✅ Created demo user");

    // Create categories
    const categoryData = [
      { name: "工作", icon: "💼", color: "#3b82f6" },
      { name: "学习", icon: "📚", color: "#8b5cf6" },
      { name: "生活", icon: "🏠", color: "#10b981" },
      { name: "健康", icon: "💪", color: "#f59e0b" },
      { name: "心情", icon: "🌈", color: "#ec4899" },
      { name: "旅行", icon: "✈️", color: "#06b6d4" },
    ];

    const createdCategories = await db
      .insert(categories)
      .values(
        categoryData.map((cat) => ({
          ...cat,
          userId,
        }))
      )
      .returning();

    console.log(`✅ Created ${createdCategories.length} categories`);

    // Create log entries
    const now = new Date();
    const logData = [
      {
        title: "开始新的项目",
        content: "今天接到了一个很有挑战性的新项目。虽然感觉压力有点大，但还是很期待能够学到新东西。团队氛围很好，大家都很积极。",
        mood: "😊",
        categoryId: createdCategories[0].id,
        userId,
        isFavorite: true,
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: "完成React课程",
        content: "终于把React进阶课程学完了！感觉对Hooks的理解更深了一层。明天打算做个小项目练练手。",
        mood: "🎉",
        categoryId: createdCategories[1].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        title: "周末大扫除",
        content: "把家里彻底清理了一遍，扔掉了很多不需要的东西。感觉整个人都轻松了，果然整洁的环境能让心情变好。",
        mood: "😌",
        categoryId: createdCategories[2].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: "健身房第一天",
        content: "办了健身卡，今天是第一次去。虽然只练了半小时就累得不行了，但还是坚持下来了。加油！",
        mood: "💪",
        categoryId: createdCategories[3].id,
        userId,
        isFavorite: true,
        createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        title: "今天的心情",
        content: "最近压力有点大，但是看到朋友们的鼓励还是挺暖心的。要学会调节自己，保持好心态。",
        mood: "😐",
        categoryId: createdCategories[4].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: "计划周末旅行",
        content: "在网上看了很多攻略，打算下个月去大理玩几天。好久没有出去旅行了，超级期待！",
        mood: "✨",
        categoryId: createdCategories[5].id,
        userId,
        isFavorite: true,
        createdAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000),
      },
      {
        title: "团队会议",
        content: "上午开了两个小时的会，讨论了项目的技术方案。大家提出了很多好建议，收获颇丰。",
        mood: "🤔",
        categoryId: createdCategories[0].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000),
      },
      {
        title: "看完一本好书",
        content: "《认知觉醒》这本书真的很不错，里面的很多观点都让我重新思考了自己的学习方法。推荐！",
        mood: "📖",
        categoryId: createdCategories[1].id,
        userId,
        isFavorite: true,
        createdAt: new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000),
      },
      {
        title: "尝试新食谱",
        content: "今天自己做了红烧肉，第一次做竟然还不错！爸妈尝了都说好吃，很有成就感。",
        mood: "🍳",
        categoryId: createdCategories[2].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000),
      },
      {
        title: "早起跑步",
        content: "今天六点半起床去公园跑步，早晨的空气真好。遇到了好几个晨跑的朋友，大家互相打气。",
        mood: "🏃",
        categoryId: createdCategories[3].id,
        userId,
        isFavorite: false,
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      },
    ];

    await db.insert(logEntries).values(logData);

    console.log(`✅ Created ${logData.length} log entries`);
    console.log("\n🎉 Database seeded successfully!");
    console.log("\nDemo account:");
    console.log("  Email: demo@example.com");
    console.log("  Password: demo123");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}

seed();
