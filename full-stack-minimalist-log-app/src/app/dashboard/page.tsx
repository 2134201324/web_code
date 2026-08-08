"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { FileText, Star, Tag, TrendingUp } from "lucide-react";

interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
}

interface Log {
  id: number;
  title: string;
  content: string;
  mood: string | null;
  isFavorite: boolean;
  createdAt: string;
  category: Category | null;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [logs, setLogs] = useState<Log[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session]);

  const fetchData = async () => {
    try {
      const [logsRes, catsRes] = await Promise.all([
        fetch("/api/logs?limit=5"),
        fetch("/api/categories"),
      ]);

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setLogs(logsData);
      }

      if (catsRes.ok) {
        const catsData = await catsRes.json();
        setCategories(catsData);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklyLogs = logs.filter((log) => new Date(log.createdAt) > weekAgo);

  if (loading) {
    return (
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid grid-cols-3 gap-6">
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            你好，{session?.user?.name} 👋
          </h1>
          <p className="text-gray-600">欢迎回来，继续记录你的生活</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">总日记数</p>
                <p className="text-2xl font-bold text-gray-900">{logs.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Tag className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">分类数</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-amber-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">本周记录</p>
                <p className="text-2xl font-bold text-gray-900">{weeklyLogs.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Logs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">最近的日记</h2>
              <Link
                href="/dashboard/logs"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                查看全部 →
              </Link>
            </div>
          </div>

          {logs.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="text-gray-400" size={32} />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">还没有日记</h3>
              <p className="text-gray-600 mb-6">开始记录你的第一篇日记吧！</p>
              <Link
                href="/dashboard/new"
                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
              >
                新建日记
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {logs.map((log) => (
                <Link
                  key={log.id}
                  href={`/dashboard/logs/${log.id}`}
                  className="block p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {log.mood && <span className="text-2xl">{log.mood}</span>}
                      <h3 className="text-lg font-semibold text-gray-900">{log.title}</h3>
                      {log.isFavorite && <Star className="text-amber-500 fill-amber-500" size={16} />}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDistanceToNow(new Date(log.createdAt), {
                        addSuffix: true,
                        locale: zhCN,
                      })}
                    </span>
                  </div>
                  <p className="text-gray-600 line-clamp-2 mb-2">{log.content}</p>
                  {log.category && (
                    <span
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: `${log.category.color}20`,
                        color: log.category.color,
                      }}
                    >
                      {log.category.icon} {log.category.name}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
