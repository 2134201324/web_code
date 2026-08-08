"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { zhCN } from "date-fns/locale";
import { Star } from "lucide-react";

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

export default function FavoritesPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await fetch("/api/logs");
      if (response.ok) {
        const data = await response.json();
        setLogs(data.filter((log: Log) => log.isFavorite));
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">收藏的日记</h1>
          <p className="text-gray-600">你特别标记的重要记录</p>
        </div>

        {logs.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="text-amber-500" size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">还没有收藏的日记</h3>
            <p className="text-gray-600 mb-6">
              在日记详情页点击星标即可收藏
            </p>
            <Link
              href="/dashboard/logs"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
            >
              查看所有日记
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {logs.map((log) => (
              <Link
                key={log.id}
                href={`/dashboard/logs/${log.id}`}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-gray-300 transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {log.mood && <span className="text-2xl">{log.mood}</span>}
                    <Star className="text-amber-500 fill-amber-500" size={16} />
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(log.createdAt), {
                      addSuffix: true,
                      locale: zhCN,
                    })}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-1">
                  {log.title}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-3 mb-4">{log.content}</p>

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

        {logs.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            共 {logs.length} 篇收藏
          </div>
        )}
      </div>
    </div>
  );
}
