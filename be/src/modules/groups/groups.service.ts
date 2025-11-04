/* eslint-disable prettier/prettier */
import { PrismaClient } from '@prisma/client';
import { PostsService } from '../posts/posts.service';

const prisma = new PrismaClient();
const postsService = new PostsService();

export class GroupsService {
  // Create group
  async createGroup(data: {
    name: string;
    description?: string;
    avatar?: string;
    banner?: string;
    isPublic: boolean;
    creatorId: string;
  }) {
    const group = await prisma.group.create({
      data: {
        name: data.name,
        description: data.description,
        avatar: data.avatar,
        banner: data.banner,
        isPublic: data.isPublic,
        creatorId: data.creatorId,
        members: {
          create: {
            userId: data.creatorId,
            role: 'ADMIN',
          },
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            members: true,
            posts: true,
          },
        },
      },
    });

    return group;
  }

  // Get group by ID
  async getGroupById(groupId: string, userId?: string) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        _count: {
          select: {
            members: true,
            posts: true,
          },
        },
      },
    });

    if (!group) {
      throw new Error('Nhóm không tồn tại');
    }

    // Check if user is member
    let isMember = false;
    let memberRole = null;
    
    if (userId) {
      const membership = await prisma.groupMember.findUnique({
        where: {
          userId_groupId: {
            userId,
            groupId,
          },
        },
      });
      
      isMember = !!membership;
      memberRole = membership?.role;
    }

    return {
      ...group,
      isMember,
      memberRole,
    };
  }

  // Get all groups with filtering
  async getGroups(options: {
    search?: string;
    publicOnly?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { search, publicOnly = true, page = 1, limit = 20 } = options;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (publicOnly) {
      where.isPublic = true;
    }

    const [groups, total] = await Promise.all([
      prisma.group.findMany({
        where,
        include: {
          creator: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          _count: {
            select: {
              members: true,
              posts: true,
            },
          },
        },
        orderBy: [{ weeklyViews: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.group.count({ where }),
    ]);

    return {
      groups,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Update group (only creator/admin can do this)
  async updateGroup(
    groupId: string,
    userId: string,
    data: {
      name?: string;
      description?: string;
      avatar?: string;
      banner?: string;
      isPublic?: boolean;
    }
  ) {
    // Check if user is admin of the group
    const membership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    });

    if (!membership || membership.role !== 'ADMIN') {
      throw new Error('Bạn không có quyền chỉnh sửa nhóm này');
    }

    return await prisma.group.update({
      where: { id: groupId },
      data,
    });
  }

  // Join group
  async joinGroup(userId: string, groupId: string) {
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { isPublic: true },
    });

    if (!group) {
      throw new Error('Nhóm không tồn tại');
    }

    // Check if already member
    const existingMembership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    });

    if (existingMembership) {
      throw new Error('Bạn đã là thành viên của nhóm này');
    }

    const membership = await prisma.groupMember.create({
      data: {
        userId,
        groupId,
        role: 'MEMBER',
      },
    });

    return membership;
  }

  // Leave group
  async leaveGroup(userId: string, groupId: string) {
    const membership = await prisma.groupMember.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    });

    if (!membership) {
      throw new Error('Bạn không phải thành viên của nhóm này');
    }

    // Check if user is the creator
    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { creatorId: true },
    });

    if (group?.creatorId === userId) {
      throw new Error('Người tạo nhóm không thể rời khỏi nhóm');
    }

    await prisma.groupMember.delete({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    });

    return { message: 'Đã rời khỏi nhóm' };
  }

  // Get group members
  async getGroupMembers(groupId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [members, total] = await Promise.all([
      prisma.groupMember.findMany({
        where: { groupId },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              avatar: true,
              reputation: true,
            },
          },
        },
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.groupMember.count({ where: { groupId } }),
    ]);

    return {
      members,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get group posts with sorting
  async getGroupPosts(
    groupId: string,
    sort: 'hot' | 'new' | 'top' | 'rising' = 'top',
    page = 1,
    limit = 20
  ) {
    return await postsService.getGroupPosts(groupId, sort, page, limit);
  }

  // Get user's joined groups
  async getUserGroups(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [memberships, total] = await Promise.all([
      prisma.groupMember.findMany({
        where: { userId },
        include: {
          group: {
            include: {
              _count: {
                select: {
                  members: true,
                  posts: true,
                },
              },
            },
          },
        },
        orderBy: { joinedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.groupMember.count({ where: { userId } }),
    ]);

    return {
      groups: memberships.map((m) => ({
        ...m.group,
        joinedAt: m.joinedAt,
        role: m.role,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

