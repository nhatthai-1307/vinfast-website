import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, User, Eye, Clock, ChevronRight, Share2, Facebook, ArrowLeft, Tag } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useLanguageStore } from '../store/useLanguageStore';

interface ArticleDetail {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: { name: string; avatar: string };
  tags: string[];
  views: number;
  createdAt: string;
}

const CATEGORIES: Record<string, string> = {
  'tin-tuc': 'Tin tức',
  'danh-gia': 'Đánh giá',
  'cong-nghe': 'Công nghệ',
  'su-kien': 'Sự kiện',
  'khuyen-mai': 'Khuyến mãi'
};

export default function NewsDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { t, lang } = useLanguageStore();
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [related, setRelated] = useState<ArticleDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/articles/${slug}`);
        setArticle(res.data.data);
        
        // Fetch related
        const relatedRes = await api.get(`/articles/${slug}/related`);
        setRelated(relatedRes.data.data);
      } catch (error) {
        console.error('Error fetching article', error);
        toast.error('Không tìm thấy bài viết');
        navigate('/news');
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
    window.scrollTo(0, 0);
  }, [slug, navigate]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Đã sao chép liên kết');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="min-h-screen bg-white pb-20 pt-20">
      {/* Breadcrumb */}
      <div className="bg-slate-50 border-b border-slate-200 py-3">
        <div className="max-w-4xl mx-auto px-4 flex items-center text-sm text-slate-500">
          <Link to="/" className="hover:text-blue-600 transition-colors">{t('detail.home')}</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <Link to="/news" className="hover:text-blue-600 transition-colors">{t('nav.news')}</Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-slate-900 font-medium truncate">{article.title}</span>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 mt-8">
        <div className="mb-8">
          <span className="inline-block bg-blue-100 text-blue-700 text-sm font-bold px-3 py-1 rounded-full mb-4">
            {CATEGORIES[article.category] || article.category}
          </span>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
            {article.title}
          </h1>
          
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 border-b border-slate-100 pb-6">
            <div className="flex items-center gap-2">
              <img 
                src={article.author?.avatar || `https://ui-avatars.com/api/?name=${article.author?.name}&background=random`} 
                alt={article.author?.name}
                className="w-8 h-8 rounded-full"
              />
              <span className="font-medium text-slate-900">{article.author?.name || 'VinFast Admin'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>{new Date(article.createdAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              <span>{article.views} {t('news.views')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>~ {Math.ceil(article.content.length / 1000)} {t('news.minRead')}</span>
            </div>
          </div>
        </div>

        <div className="mb-10">
          <img 
            src={article.coverImage} 
            alt={article.title}
            className="w-full h-auto rounded-2xl shadow-md object-cover max-h-[500px]"
          />
        </div>

        {/* Content */}
        <div 
          className="prose prose-lg prose-blue max-w-none text-slate-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Tags & Share */}
        <div className="mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-2">
            <Tag className="w-5 h-5 text-slate-400 mr-1" />
            {article.tags.map((tag, idx) => (
              <span key={idx} className="bg-slate-100 text-slate-600 text-xs font-medium px-2.5 py-1 rounded-lg">
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">{t('newsdetail.share')}</span>
            <button onClick={copyLink} className="p-2 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-colors" title="Copy Link">
              <Share2 className="w-4 h-4" />
            </button>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer" className="p-2 bg-blue-100 text-blue-600 rounded-full hover:bg-blue-200 transition-colors" title="Facebook">
              <Facebook className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="mt-8">
          <Link to="/news" className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-800 transition-colors">
            <ArrowLeft className="w-4 h-4" /> {t('newsdetail.backToNews')}
          </Link>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <div className="bg-slate-50 mt-16 py-16 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">{t('newsdetail.related')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map(item => (
                <Link key={item._id} to={`/news/${item.slug}`} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={item.coverImage} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {item.views}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
