import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import Article from '../models/Article';

// Generate slug helper
const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/([^0-9a-z-\s])/g, '')
    .replace(/(\s+)/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// GET /api/articles
export const getArticles = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 9;
    const skip = (page - 1) * limit;

    const query: any = { isPublished: true };

    if (req.query.category) {
      query.category = req.query.category;
    }
    
    if (req.query.search) {
      query.title = { $regex: req.query.search, $options: 'i' };
    }

    const articles = await Article.find(query)
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Article.countDocuments(query);

    res.json({
      success: true,
      data: articles,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/articles/:slug
export const getArticleBySlug = async (req: Request, res: Response) => {
  try {
    const article = await Article.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar');

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/articles/:slug/related
export const getRelatedArticles = async (req: Request, res: Response) => {
  try {
    const currentArticle = await Article.findOne({ slug: req.params.slug });
    if (!currentArticle) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    const articles = await Article.find({
      category: currentArticle.category,
      _id: { $ne: currentArticle._id },
      isPublished: true
    })
      .populate('author', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(3);

    res.json({ success: true, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/articles (Admin)
export const createArticle = async (req: AuthRequest, res: Response) => {
  try {
    const { title, excerpt, content, coverImage, category, tags, isPublished } = req.body;
    let slug = generateSlug(title);

    // Check if slug exists
    const existing = await Article.findOne({ slug });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const article = new Article({
      title,
      slug,
      excerpt,
      content,
      coverImage,
      category,
      tags,
      isPublished,
      author: req.user?._id
    });

    await article.save();
    res.status(201).json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/articles/admin/all (Admin)
export const getAllArticlesAdmin = async (req: Request, res: Response) => {
  try {
    const articles = await Article.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: articles });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// PUT /api/articles/:id (Admin)
export const updateArticle = async (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    let updateData = { ...req.body };
    
    if (title) {
      updateData.slug = generateSlug(title);
      const existing = await Article.findOne({ slug: updateData.slug, _id: { $ne: req.params.id } });
      if (existing) {
        updateData.slug = `${updateData.slug}-${Date.now()}`;
      }
    }

    const article = await Article.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }

    res.json({ success: true, data: article });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// DELETE /api/articles/:id (Admin)
export const deleteArticle = async (req: Request, res: Response) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    if (!article) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    res.json({ success: true, message: 'Article deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
