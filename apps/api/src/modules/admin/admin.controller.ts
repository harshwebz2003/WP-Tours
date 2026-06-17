import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { paginate } from '../../utils/helpers';

// ─── GET /api/admin/analytics (admin) ─────────────────────────────
export async function getAnalyticsSummary(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Total counts
    const totalUsers = await prisma.user.count();
    const totalBookings = await prisma.booking.count();
    const totalPackages = await prisma.tourPackage.count();

    // 2. Total revenue (sum of finalPrice for PAID/CONFIRMED/COMPLETED bookings)
    const revenueAggregation = await prisma.booking.aggregate({
      where: {
        paymentStatus: 'PAID',
        status: { in: ['CONFIRMED', 'COMPLETED'] },
      },
      _sum: {
        finalPrice: true,
      },
    });
    const totalRevenue = revenueAggregation._sum.finalPrice || 0;

    // 3. Month-over-Month calculation (simple mock or actual date comparison)
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    const [thisMonthRevenueAgg, lastMonthRevenueAgg] = await Promise.all([
      prisma.booking.aggregate({
        where: {
          paymentStatus: 'PAID',
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          createdAt: { gte: startOfThisMonth },
        },
        _sum: { finalPrice: true },
      }),
      prisma.booking.aggregate({
        where: {
          paymentStatus: 'PAID',
          status: { in: ['CONFIRMED', 'COMPLETED'] },
          createdAt: { gte: startOfLastMonth, lt: startOfThisMonth },
        },
        _sum: { finalPrice: true },
      }),
    ]);

    const thisMonthRevenue = thisMonthRevenueAgg._sum.finalPrice || 0;
    const lastMonthRevenue = lastMonthRevenueAgg._sum.finalPrice || 0;
    let revenueChange = 0;
    if (lastMonthRevenue > 0) {
      revenueChange = ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100;
    } else if (thisMonthRevenue > 0) {
      revenueChange = 100;
    }

    const [thisMonthBookings, lastMonthBookings] = await Promise.all([
      prisma.booking.count({ where: { createdAt: { gte: startOfThisMonth } } }),
      prisma.booking.count({ where: { createdAt: { gte: startOfLastMonth, lt: startOfThisMonth } } }),
    ]);
    let bookingsChange = 0;
    if (lastMonthBookings > 0) {
      bookingsChange = ((thisMonthBookings - lastMonthBookings) / lastMonthBookings) * 100;
    } else if (thisMonthBookings > 0) {
      bookingsChange = 100;
    }

    const [thisMonthUsers, lastMonthUsers] = await Promise.all([
      prisma.user.count({ where: { createdAt: { gte: startOfThisMonth } } }),
      prisma.user.count({ where: { createdAt: { gte: startOfLastMonth, lt: startOfThisMonth } } }),
    ]);
    let usersChange = 0;
    if (lastMonthUsers > 0) {
      usersChange = ((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100;
    } else if (thisMonthUsers > 0) {
      usersChange = 100;
    }

    // 4. Revenue chart (last 12 months)
    const monthlyData: Record<string, { revenue: number; bookings: number }> = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      monthlyData[monthKey] = { revenue: 0, bookings: 0 };
    }

    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const bookingsForChart = await prisma.booking.findMany({
      where: {
        createdAt: { gte: twelveMonthsAgo },
      },
      select: {
        finalPrice: true,
        status: true,
        paymentStatus: true,
        createdAt: true,
      },
    });

    bookingsForChart.forEach((b) => {
      const monthKey = b.createdAt.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      if (monthlyData[monthKey]) {
        monthlyData[monthKey].bookings += 1;
        if (b.paymentStatus === 'PAID' && ['CONFIRMED', 'COMPLETED'].includes(b.status)) {
          monthlyData[monthKey].revenue += b.finalPrice;
        }
      }
    });

    const revenueChart = Object.entries(monthlyData).map(([month, val]) => ({
      month,
      revenue: val.revenue,
      bookings: val.bookings,
    }));

    // 5. Bookings by Category breakdown
    // Since prisma schema bookings relation has packages, we can fetch all booking with package relations
    const bookingsWithPackage = await prisma.booking.findMany({
      where: {
        type: 'PACKAGE',
        status: { in: ['CONFIRMED', 'COMPLETED'] },
      },
      include: {
        package: { select: { category: true } },
      },
    });

    const categoryBreakdown: Record<string, { count: number; revenue: number }> = {};
    bookingsWithPackage.forEach((b) => {
      if (b.package) {
        const cat = b.package.category;
        if (!categoryBreakdown[cat]) {
          categoryBreakdown[cat] = { count: 0, revenue: 0 };
        }
        categoryBreakdown[cat].count += 1;
        categoryBreakdown[cat].revenue += b.finalPrice;
      }
    });

    const bookingsByCategory = Object.entries(categoryBreakdown).map(([category, val]) => ({
      category,
      count: val.count,
      revenue: val.revenue,
    }));

    // 6. Recent bookings
    const recentBookings = await prisma.booking.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        package: { select: { name: true } },
        hotel: { select: { name: true } },
        transport: { select: { name: true } },
      },
    });

    // 7. Top destinations by booking count
    const topPackages = await prisma.booking.groupBy({
      by: ['packageId'],
      where: {
        type: 'PACKAGE',
        status: { in: ['CONFIRMED', 'COMPLETED'] },
        packageId: { not: null },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 5,
    });

    const topDestinations = await Promise.all(
      topPackages.map(async (item) => {
        const pkg = await prisma.tourPackage.findUnique({
          where: { id: item.packageId! },
          include: { destination: { select: { name: true } } },
        });
        return {
          packageName: pkg?.name || 'Unknown Tour',
          destinationName: pkg?.destination?.name || 'Sri Lanka',
          bookingsCount: item._count.id,
        };
      })
    );

    res.json({
      success: true,
      data: {
        summary: {
          totalRevenue,
          totalBookings,
          totalUsers,
          totalPackages,
          revenueChange,
          bookingsChange,
          usersChange,
        },
        revenueChart,
        bookingsByCategory,
        recentBookings,
        topDestinations,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/admin/users (admin) ──────────────────────────────────
export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const search = req.query.search as string;
    const { skip, take } = paginate(page, limit);

    const where: Record<string, any> = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          avatar: true,
          nationality: true,
          language: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        users,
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

// ─── GET /api/admin/users/:id (admin) ──────────────────────────────
export async function getUserById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        avatar: true,
        nationality: true,
        language: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        bookings: {
          orderBy: { createdAt: 'desc' },
          include: {
            package: { select: { name: true } },
            hotel: { select: { name: true } },
          },
        },
      },
    });

    if (!user) throw createError('User not found', 404);

    // Calculate spend statistics
    const totalSpentAgg = await prisma.booking.aggregate({
      where: {
        userId: id,
        paymentStatus: 'PAID',
      },
      _sum: {
        finalPrice: true,
      },
    });

    res.json({
      success: true,
      data: {
        user,
        stats: {
          bookingsCount: user.bookings.length,
          totalSpent: totalSpentAgg._sum.finalPrice || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/admin/users/:id/role (admin) ─────────────────────────
export async function updateUserRole(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { role } = req.body as { role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' };

    if (!role || !['USER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
      throw createError('Invalid role role must be USER, ADMIN, or SUPER_ADMIN', 400);
    }

    // Only SUPER_ADMIN can grant ADMIN or SUPER_ADMIN roles
    const currentUserRole = req.user!.role;
    if (currentUserRole !== 'SUPER_ADMIN' && ['ADMIN', 'SUPER_ADMIN'].includes(role)) {
      throw createError('Access denied: Only Super Admins can promote users to Admins', 403);
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw createError('User not found', 404);

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    res.json({
      success: true,
      message: `User role updated to ${role} successfully`,
      data: { user: updated },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/admin/users/:id (admin deactivation) ──────────────
export async function deactivateUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { isActive } = req.body as { isActive: boolean };

    if (isActive === undefined) {
      throw createError('isActive flag is required', 400);
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw createError('User not found', 404);

    // Prevent deactivating yourself
    if (user.id === req.user!.id) {
      throw createError('You cannot deactivate your own account', 400);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: { id: true, name: true, email: true, isActive: true },
    });

    res.json({
      success: true,
      message: isActive ? 'User account activated successfully' : 'User account deactivated successfully',
      data: { user: updated },
    });
  } catch (error) {
    next(error);
  }
}

// ─── CMS Operations ───────────────────────────────────────────────

// GET /api/admin/cms
export async function getCmsPages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pages = await prisma.pageContent.findMany({
      orderBy: { key: 'asc' },
    });

    res.json({
      success: true,
      data: { pages },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/admin/cms/:key
export async function getCmsPageByKey(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { key } = req.params;

    const page = await prisma.pageContent.findUnique({
      where: { key },
    });

    if (!page) throw createError('CMS page not found', 404);

    res.json({
      success: true,
      data: { page },
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/admin/cms/:key
export async function updateCmsPage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { key } = req.params;
    const { title, content, isActive } = req.body as {
      title?: string;
      content?: Record<string, any>;
      isActive?: boolean;
    };

    const existingPage = await prisma.pageContent.findUnique({ where: { key } });
    if (!existingPage) throw createError('CMS page not found', 404);

    const updated = await prisma.pageContent.update({
      where: { key },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    res.json({
      success: true,
      message: 'CMS page content updated successfully',
      data: { page: updated },
    });
  } catch (error) {
    next(error);
  }
}
