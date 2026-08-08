"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [session, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (session) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4">
      <div className="max-w-4xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            日记本 📝
          </h1>
          <p className="text-2xl text-gray-600 mb-2">记录生活，感受美好</p>
          <p className="text-lg text-gray-500">
            简约而不简单的日记应用，专为年轻人设计
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-xl p-12 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="text-center">
              <div className="text-4xl mb-3">✨</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">简约设计</h3>
              <p className="text-gray-600 text-sm">专注内容，去除干扰</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">🔒</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">安全私密</h3>
              <p className="text-gray-600 text-sm">你的记录只属于你</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">智能管理</h3>
              <p className="text-gray-600 text-sm">分类整理，一目了然</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signin"
              className="bg-blue-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
            >
              立即开始
            </Link>
            <Link
              href="/auth/signup"
              className="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition border-2 border-gray-200"
            >
              注册账号
            </Link>
          </div>
        </div>

        <div className="text-sm text-gray-600">
          <p className="mb-2">演示账号快速体验</p>
          <p>
            邮箱: <span className="font-mono bg-white px-2 py-1 rounded">demo@example.com</span> | 
            密码: <span className="font-mono bg-white px-2 py-1 rounded">demo123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
