import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Newspaper, Plus, Edit, Trash2, X, Eye, EyeOff, Save, Image as ImageIcon } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

interface Article {
  _id: string;
  title: string;
  category: string;
  isPublished: boolean;
  views: number;
  createdAt: string;
  author: { name: string };
}

const CATEGORIES = [
  { value: 'tin-tuc', label: 'Tin tức' },
  { value: 'danh-gia', label: 'Đánh giá' },
  { value: 'cong-nghe', label: 'Công nghệ' },
  { value: 'su-kien', label: 'Sự kiện' },
  { value: 'khuyen-mai', label: 'Khuyến mãi' }
];

export default function AdminArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { accessToken: token } = useAuthStore();
  
  // Form State
  const [formData, setFormData] = useState({
    _id: '',
    title: '',
    excerpt: '',
    content: '',
    coverImage: '',
    category: 'tin-tuc',
    tags: '',
    isPublished: false
  });

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const res = await api.get('/articles/admin/all');
      setArticles(res.data.data);
    } catch (error) {
      toast.error('Lỗi khi tải danh sách bài viết');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleEdit = async (id: string) => {
    try {
      const fullRes = await api.get('/articles/admin/all');
      const fullItem = fullRes.data.data.find((a: any) => a._id === id);
      if (!fullItem) return;
      
      setFormData({
        _id: fullItem._id,
        title: fullItem.title,
        excerpt: fullItem.excerpt,
        content: fullItem.content,
        coverImage: fullItem.coverImage,
        category: fullItem.category,
        tags: fullItem.tags ? fullItem.tags.join(', ') : '',
        isPublished: fullItem.isPublished
      });
      setIsModalOpen(true);
    } catch (err) {
      toast.error('Không thể tải chi tiết bài viết');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa bài viết này?')) return;
    try {
      await api.delete(`/articles/${id}`);
      toast.success('Xóa thành công');
      fetchArticles();
    } catch (error) {
      toast.error('Lỗi khi xóa bài viết');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
      };

      if (formData._id) {
        await api.put(`/articles/${formData._id}`, payload);
        toast.success('Cập nhật thành công');
      } else {
        await api.post('/articles', payload);
        toast.success('Thêm bài viết thành công');
      }
      setIsModalOpen(false);
      fetchArticles();
    } catch (error) {
      toast.error('Có lỗi xảy ra');
    }
  };

  const openNewModal = () => {
    setFormData({
      _id: '',
      title: '',
      excerpt: '',
      content: '',
      coverImage: '',
      category: 'tin-tuc',
      tags: '',
      isPublished: false
    });
    setIsModalOpen(true);
  };

  const totalPublished = articles.filter(a => a.isPublished).length;
  const totalViews = articles.reduce((acc, a) => acc + a.views, 0);

  return (
    <div className="text-gray-900 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Newspaper className="w-6 h-6 text-blue-600" /> QUẢN LÝ BÀI VIẾT & TIN TỨC
          </h1>
          <p className="text-gray-500 text-xs mt-1">Quản lý tin tức, sự kiện, công nghệ và bài đánh giá xe VinFast</p>
        </div>
        <button
          onClick={openNewModal}
          className="btn-electric py-2 px-4 text-xs font-bold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm Bài Viết
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="text-gray-500 text-xs font-bold uppercase mb-1">Tổng bài viết</div>
          <div className="text-2xl font-extrabold text-gray-900">{articles.length}</div>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="text-gray-500 text-xs font-bold uppercase mb-1">Đã xuất bản</div>
          <div className="text-2xl font-extrabold text-emerald-600">{totalPublished}</div>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="text-gray-500 text-xs font-bold uppercase mb-1">Bản nháp</div>
          <div className="text-2xl font-extrabold text-amber-600">{articles.length - totalPublished}</div>
        </div>
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <div className="text-gray-500 text-xs font-bold uppercase mb-1">Tổng lượt xem</div>
          <div className="text-2xl font-extrabold text-blue-600">{totalViews}</div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-900 border-collapse">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-100 uppercase font-bold text-[10px]">
              <tr>
                <th className="px-6 py-4">Tiêu đề</th>
                <th className="px-6 py-4">Chuyên mục</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4">Lượt xem</th>
                <th className="px-6 py-4">Ngày tạo</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">Đang tải...</td>
                </tr>
              ) : articles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">Chưa có bài viết nào</td>
                </tr>
              ) : (
                articles.map(article => (
                  <tr key={article._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900 max-w-xs truncate">
                      {article.title}
                    </td>
                    <td className="px-6 py-4 text-gray-600 font-medium">
                      {CATEGORIES.find(c => c.value === article.category)?.label}
                    </td>
                    <td className="px-6 py-4">
                      {article.isPublished ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Eye className="w-3 h-3" /> Đã đăng
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <EyeOff className="w-3 h-3" /> Bản nháp
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-700">{article.views}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(article.createdAt).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button onClick={() => handleEdit(article._id)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(article._id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl border border-gray-200 w-full max-w-4xl shadow-2xl my-8">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">
                {formData._id ? 'Cập nhật Bài Viết' : 'Thêm Bài Viết Mới'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Tiêu đề bài viết</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Chuyên mục</label>
                    <select
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      {CATEGORIES.map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Ảnh Cover (URL)</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <ImageIcon className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                          value={formData.coverImage}
                          onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Từ khóa (Tags) - Cách nhau bởi dấu phẩy</label>
                    <input
                      type="text"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      placeholder="VF 3, xe điện, ra mắt..."
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.isPublished}
                        onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      <span className="ml-3 text-xs font-bold text-gray-800">Xuất bản (Hiển thị cho khách)</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Mô tả ngắn (Excerpt)</label>
                    <textarea
                      required
                      rows={3}
                      maxLength={300}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-blue-500 resize-none"
                      value={formData.excerpt}
                      onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                    />
                    <div className="text-right text-[10px] text-gray-400 mt-1">{formData.excerpt.length}/300</div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Nội dung HTML (Content)</label>
                    <textarea
                      required
                      rows={10}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:outline-none focus:border-blue-500 font-mono text-xs"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="<p>Nhập nội dung ở định dạng HTML...</p>"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-electric py-2.5 px-6 text-xs font-bold flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Lưu Bài Viết
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
