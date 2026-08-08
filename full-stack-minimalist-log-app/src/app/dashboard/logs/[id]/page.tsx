"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Edit2, Trash2, Save, Star, X } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";
import { zhCN } from "date-fns/locale";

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
  updatedAt: string;
  category: Category | null;
}

const moods = ["😊", "😢", "😡", "😴", "🎉", "🤔", "💪", "😌", "✨", "🌈"];

export default function LogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [log, setLog] = useState<Log | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editMood, setEditMood] = useState("");
  const [editCategoryId, setEditCategoryId] = useState<number | null>(null);
  const [editIsFavorite, setEditIsFavorite] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchLog();
    fetchCategories();
  }, [id]);

  const fetchLog = async () => {
    try {
      const response = await fetch(`/api/logs/${id}`);
      if (response.ok) {
        const data = await response.json();
        setLog(data);
        setEditTitle(data.title);
        setEditContent(data.content);
        setEditMood(data.mood || "");
        setEditCategoryId(data.categoryId);
        setEditIsFavorite(data.isFavorite);
      }
    } catch (error) {
      console.error("Failed to fetch log:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/logs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          content: editContent,
          mood: editMood || null,
          categoryId: editCategoryId || null,
          isFavorite: editIsFavorite,
        }),
      });

      if (response.ok) {
        await fetchLog();
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Failed to update log:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("确定要删除这篇日记吗？")) {
      return;
    }

    try {
      const response = await fetch(`/api/logs/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/dashboard/logs");
        router.refresh();
      }
    } catch (error) {
      console.error("Failed to delete log:", error);
    }
  };

  const toggleFavorite = async () => {
    try {
      const response = await fetch(`/api/logs/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isFavorite: !log?.isFavorite,
        }),
      });

      if (response.ok) {
        await fetchLog();
      }
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!log) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">日记未找到</h2>
          <Link href="/dashboard/logs" className="text-blue-600 hover:text-blue-700">
            返回列表
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/dashboard/logs"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft size={20} />
            返回
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {isEditing ? (
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">编辑日记</h2>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Mood Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">心情</label>
                  <div className="flex flex-wrap gap-2">
                    {moods.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEditMood(editMood === m ? "" : m)}
                        className={`text-3xl p-3 rounded-lg transition ${
                          editMood === m
                            ? "bg-blue-100 ring-2 ring-blue-500"
                            : "bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-2">
                    标题
                  </label>
                  <input
                    id="edit-title"
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="edit-category" className="block text-sm font-medium text-gray-700 mb-2">
                    分类
                  </label>
                  <select
                    id="edit-category"
                    value={editCategoryId || ""}
                    onChange={(e) => setEditCategoryId(e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="">无分类</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Content */}
                <div>
                  <label htmlFor="edit-content" className="block text-sm font-medium text-gray-700 mb-2">
                    内容
                  </label>
                  <textarea
                    id="edit-content"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={12}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>

                {/* Favorite */}
                <div className="flex items-center gap-2">
                  <input
                    id="edit-favorite"
                    type="checkbox"
                    checked={editIsFavorite}
                    onChange={(e) => setEditIsFavorite(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="edit-favorite" className="text-sm text-gray-700">
                    标记为收藏
                  </label>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <Save size={20} />
                    {saving ? "保存中..." : "保存"}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="p-8 border-b border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3 flex-1">
                    {log.mood && <span className="text-4xl">{log.mood}</span>}
                    <h1 className="text-3xl font-bold text-gray-900">{log.title}</h1>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleFavorite}
                      className={`p-2 rounded-lg transition ${
                        log.isFavorite
                          ? "text-amber-500 hover:bg-amber-50"
                          : "text-gray-400 hover:bg-gray-50"
                      }`}
                    >
                      <Star size={20} className={log.isFavorite ? "fill-amber-500" : ""} />
                    </button>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition"
                    >
                      <Edit2 size={20} />
                    </button>
                    <button
                      onClick={handleDelete}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    创建于 {format(new Date(log.createdAt), "yyyy年MM月dd日 HH:mm", { locale: zhCN })}
                  </span>
                  {log.createdAt !== log.updatedAt && (
                    <span>
                      · 更新于 {formatDistanceToNow(new Date(log.updatedAt), {
                        addSuffix: true,
                        locale: zhCN,
                      })}
                    </span>
                  )}
                </div>

                {log.category && (
                  <div className="mt-4">
                    <span
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-sm font-medium"
                      style={{
                        backgroundColor: `${log.category.color}20`,
                        color: log.category.color,
                      }}
                    >
                      {log.category.icon} {log.category.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-8">
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{log.content}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
