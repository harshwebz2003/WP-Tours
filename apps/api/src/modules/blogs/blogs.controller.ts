import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { paginate, generateSlug } from '../../utils/helpers';

// ─── GET /api/blogs (public, paginated) ───────────────────────────
export async function getBlogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '10', 10);
    const search = req.query.search as string;
    const tag = req.query.tag as string;
    const { skip, take } = paginate(page, limit);

    const where: Record<string, any> = { isPublished: true };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (tag) {
      where.tags = { has: tag };
    }

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.blog.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        blogs,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/blogs/:slug (public) ────────────────────────────────
export async function getBlogBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params;

    const blog = await prisma.blog.findUnique({
      where: { slug },
    });

    if (!blog) {
      throw createError('Blog post not found', 404);
    }

    // Only allow admins to view unpublished blogs by slug
    const isAdmin = req.user && ['ADMIN', 'SUPER_ADMIN'].includes(req.user.role);
    if (!blog.isPublished && !isAdmin) {
      throw createError('Blog post not found', 404);
    }

    // Increment views asynchronously
    await prisma.blog.update({
      where: { id: blog.id },
      data: { views: { increment: 1 } },
    });

    res.json({
      success: true,
      data: { blog },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/blogs/featured (public) ─────────────────────────────
export async function getFeaturedBlogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const blogs = await prisma.blog.findMany({
      where: { isPublished: true },
      take: 3,
      orderBy: { views: 'desc' },
    });

    res.json({
      success: true,
      data: { blogs },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/blogs/tags (public) ─────────────────────────────────
export async function getBlogTags(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const blogs = await prisma.blog.findMany({
      where: { isPublished: true },
      select: { tags: true },
    });

    const tagsSet = new Set<string>();
    blogs.forEach((b) => {
      b.tags.forEach((tag) => tagsSet.add(tag));
    });

    res.json({
      success: true,
      data: { tags: Array.from(tagsSet) },
    });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/blogs (admin) ──────────────────────────────────────
export async function createBlog(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      title,
      content,
      excerpt,
      coverImage,
      author,
      tags,
      readTime,
      isPublished,
      seoTitle,
      seoDesc,
    } = req.body as {
      title: string;
      content: string;
      excerpt?: string;
      coverImage?: string;
      author?: string;
      tags?: string[];
      readTime?: number;
      isPublished?: boolean;
      seoTitle?: string;
      seoDesc?: string;
    };

    if (!title) throw createError('Title is required', 400);
    if (!content) throw createError('Content is required', 400);

    const slug = generateSlug(title);
    const existing = await prisma.blog.findUnique({ where: { slug } });
    if (existing) {
      throw createError('A blog post with a similar title already exists', 409);
    }

    const calculatedReadTime = readTime || Math.max(1, Math.ceil(content.split(/\s+/).length / 200));

    const blog = await prisma.blog.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        coverImage,
        author: author || 'WP Tours & Travels',
        tags: tags || [],
        readTime: calculatedReadTime,
        isPublished: isPublished !== undefined ? isPublished : false,
        seoTitle,
        seoDesc,
        publishedAt: isPublished ? new Date() : null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Blog post created successfully',
      data: { blog },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/blogs/:id (admin) ───────────────────────────────────
export async function updateBlog(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      excerpt,
      coverImage,
      author,
      tags,
      readTime,
      isPublished,
      seoTitle,
      seoDesc,
    } = req.body as {
      title?: string;
      content?: string;
      excerpt?: string;
      coverImage?: string;
      author?: string;
      tags?: string[];
      readTime?: number;
      isPublished?: boolean;
      seoTitle?: string;
      seoDesc?: string;
    };

    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) throw createError('Blog post not found', 404);

    let slug = blog.slug;
    if (title && title !== blog.title) {
      slug = generateSlug(title);
      const existing = await prisma.blog.findUnique({ where: { slug } });
      if (existing && existing.id !== id) {
        throw createError('A blog post with a similar title already exists', 409);
      }
    }

    let calculatedReadTime = blog.readTime;
    if (content) {
      calculatedReadTime = readTime || Math.max(1, Math.ceil(content.split(/\s+/).length / 200));
    }

    const updated = await prisma.blog.update({
      where: { id },
      data: {
        ...(title && { title }),
        slug,
        ...(content && { content }),
        excerpt,
        coverImage,
        ...(author && { author }),
        ...(tags && { tags }),
        readTime: calculatedReadTime,
        ...(isPublished !== undefined && { isPublished }),
        seoTitle,
        seoDesc,
        publishedAt: isPublished && !blog.isPublished ? new Date() : blog.publishedAt,
      },
    });

    res.json({
      success: true,
      message: 'Blog post updated successfully',
      data: { blog: updated },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PATCH /api/blogs/:id/publish (admin) ─────────────────────────
export async function publishBlog(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { isPublished } = req.body as { isPublished: boolean };

    if (isPublished === undefined) {
      throw createError('isPublished flag is required', 400);
    }

    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) throw createError('Blog post not found', 404);

    const updated = await prisma.blog.update({
      where: { id },
      data: {
        isPublished,
        publishedAt: isPublished ? new Date() : null,
      },
    });

    res.json({
      success: true,
      message: isPublished ? 'Blog post published successfully' : 'Blog post unpublished successfully',
      data: { blog: updated },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/blogs/:id (admin) ────────────────────────────────
export async function deleteBlog(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) throw createError('Blog post not found', 404);

    await prisma.blog.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Blog post deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
