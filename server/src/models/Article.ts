import mongoose, { Schema, Document } from 'mongoose';

export interface IArticle extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: mongoose.Types.ObjectId;
  tags: string[];
  views: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  excerpt: { type: String, required: true, maxlength: 300 },
  content: { type: String, required: true },
  coverImage: { type: String, default: '' },
  category: { type: String, required: true, enum: ['tin-tuc', 'danh-gia', 'cong-nghe', 'su-kien', 'khuyen-mai'] },
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  tags: [{ type: String, trim: true }],
  views: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
}, { timestamps: true });

ArticleSchema.index({ category: 1, isPublished: 1 });

export default mongoose.model<IArticle>('Article', ArticleSchema);
