import { prisma } from '../lib/prisma';
import { Status, Priority, Prisma } from '@prisma/client';

export interface ComplaintFilters {
  status?: Status;
  priority?: Priority;
  departmentId?: string;
  createdById?: string;
  assigneeId?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface ComplaintListResult {
  items: any[];
  total: number;
  page: number;
  limit: number;
}

export class ComplaintRepository {
  /**
   * สร้าง where clause สำหรับ filter complaints ตาม role ของ user
   */
  private buildWhereClause(user: { id: string; role: string; departmentId?: string | null; phoneNumber?: string }, filters: ComplaintFilters = {}): Prisma.ComplaintWhereInput {
    const where: Prisma.ComplaintWhereInput = {};
    
    // Apply filters
    if (filters.status) where.status = filters.status;
    if (filters.priority) where.priority = filters.priority;
    if (filters.departmentId) where.departmentId = filters.departmentId;

    // Role-based filtering
    // ให้ user 0822222222 เห็นทุก complaint
    if (user.phoneNumber === '0822222222') {
      // ไม่ต้องเพิ่ม filter อะไร = เห็นทุก complaint
    } else if (user.role === 'RESIDENT') {
      if (user.departmentId) {
        where.AND = [
          { createdById: user.id },
          { category: { departmentId: user.departmentId } }
        ];
      } else {
        where.createdById = user.id;
      }
    } else if (user.role === 'OFFICER' && user.departmentId) {
      where.OR = [
        { departmentId: user.departmentId },
        { category: { departmentId: user.departmentId } },
        { createdById: user.id } // ให้ OFFICER เห็น complaint ที่ตัวเองสร้าง
      ];
    }

    return where;
  }

  /**
   * ดึงรายการ complaints พร้อม pagination
   */
  async findMany(
    user: { id: string; role: string; departmentId?: string | null; phoneNumber?: string },
    filters: ComplaintFilters = {},
    pagination: PaginationParams
  ): Promise<ComplaintListResult> {
    const where = this.buildWhereClause(user, filters);
    const skip = (pagination.page - 1) * pagination.limit;

    const [items, total] = await Promise.all([
      prisma.complaint.findMany({
        where,
        skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
        include: { 
          category: {
            include: { department: true }
          }, 
          department: true,
          attachments: true
        },
      }),
      prisma.complaint.count({ where }),
    ]);

    const mapped = items.map((c) => ({
      ...c,
      categoryName: c.category.name,
      departmentName: c.department?.name || c.category?.department?.name,
      categoryDepartmentId: c.category?.departmentId,
      attachments: c.attachments || [],
    }));

    return {
      items: mapped,
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  /**
   * ดึง complaint ตาม ID
   */
  async findById(id: string) {
    return prisma.complaint.findUnique({
      where: { id },
      include: {
        category: {
          include: { department: true }
        },
        department: true,
        assignee: true,
        createdBy: true,
        attachments: true,
        activities: {
          orderBy: { createdAt: 'desc' },
          include: { 
            performedBy: {
              include: { department: true }
            }
          },
        },
      },
    });
  }

  /**
   * สร้าง complaint ใหม่
   */
  async create(data: {
    title: string;
    description: string;
    categoryId: string;
    priority: Priority;
    departmentId?: string | null;
    projectId?: string | null;
    createdById: string;
    attachments?: Array<{ url: string; type: string }>;
    latitude?: number | null;
    longitude?: number | null;
    slaHours?: number | null;
    dueDate?: Date | null;
    isOverdue?: boolean;
  }) {
    return prisma.complaint.create({
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        priority: data.priority,
        departmentId: data.departmentId,
        projectId: data.projectId,
        createdById: data.createdById,
        latitude: data.latitude,
        longitude: data.longitude,
        slaHours: data.slaHours,
        dueDate: data.dueDate,
        isOverdue: data.isOverdue ?? false,
        attachments: data.attachments && data.attachments.length > 0 ? {
          create: data.attachments.map((a) => ({ fileUrl: a.url, fileType: a.type })),
        } : undefined,
      },
    });
  }

  /**
   * อัพเดท complaint
   */
  async update(id: string, data: {
    status?: Status;
    description?: string;
    priority?: Priority;
    assigneeId?: string | null;
    resolvedAt?: Date | null;
    isOverdue?: boolean;
    slaHours?: number | null;
    dueDate?: Date | null;
  }) {
    return prisma.complaint.update({
      where: { id },
      data,
    });
  }

  /**
   * ดึง complaint status เดิม
   */
  async getStatus(id: string): Promise<Status | null> {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      select: { status: true },
    });
    return complaint?.status || null;
  }

  /**
   * ดึง assigneeId เดิม
   */
  async getAssigneeId(id: string): Promise<string | null> {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      select: { assigneeId: true },
    });
    return complaint?.assigneeId || null;
  }

  /**
   * ดึง priority เดิม
   */
  async getPriority(id: string): Promise<Priority | null> {
    const complaint = await prisma.complaint.findUnique({
      where: { id },
      select: { priority: true },
    });
    return complaint?.priority || null;
  }
}

