/* eslint-disable prettier/prettier */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class SearchService {
  // Unified search: tìm kiếm posts, groups và users cùng lúc
  async unifiedSearch(query: string, limit = 10) {
    if (!query || query.trim().length === 0) {
      return {
        posts: [],
        groups: [],
        users: [],
      };
    }

    const searchTerm = query.trim();

    // Tìm kiếm song song để tăng performance
    const [posts, groups, users] = await Promise.all([
      // Tìm posts
      prisma.post.findMany({
        where: {
          isDeleted: false,
          isPublished: true,
          OR: [
            { title: { contains: searchTerm, mode: 'insensitive' } },
            { content: { contains: searchTerm, mode: 'insensitive' } },
          ],
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          group: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          media: {
            take: 1,
            orderBy: { order: 'asc' },
          },
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
        orderBy: [{ hotScore: 'desc' }, { createdAt: 'desc' }],
        take: limit,
      }),

      // Tìm groups
      prisma.group.findMany({
        where: {
          OR: [
            { name: { contains: searchTerm, mode: 'insensitive' } },
            { description: { contains: searchTerm, mode: 'insensitive' } },
          ],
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
        orderBy: [{ weeklyViews: 'desc' }, { createdAt: 'desc' }],
        take: limit,
      }),

      // Tìm users
      prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { username: { contains: searchTerm, mode: 'insensitive' } },
            { firstName: { contains: searchTerm, mode: 'insensitive' } },
            { lastName: { contains: searchTerm, mode: 'insensitive' } },
            { bio: { contains: searchTerm, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true,
          banner: true,
          bio: true,
          reputation: true,
          isVerified: true,
          createdAt: true,
          _count: {
            select: {
              posts: true,
              followers: true,
              groupMemberships: true,
            },
          },
        },
        orderBy: [{ reputation: 'desc' }, { createdAt: 'desc' }],
        take: limit,
      }),
    ]);

    return {
      posts,
      groups,
      users,
    };
  }

  // Tìm kiếm chỉ posts
  async searchPosts(query: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          isDeleted: false,
          isPublished: true,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ],
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
          group: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
          media: {
            orderBy: { order: 'asc' },
          },
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
        orderBy: [{ hotScore: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.post.count({
        where: {
          isDeleted: false,
          isPublished: true,
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { content: { contains: query, mode: 'insensitive' } },
          ],
        },
      }),
    ]);

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Tìm kiếm chỉ groups
  async searchGroups(query: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [groups, total] = await Promise.all([
      prisma.group.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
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
        orderBy: [{ weeklyViews: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.group.count({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ],
        },
      }),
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

  // Tìm kiếm chỉ users
  async searchUsers(query: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { firstName: { contains: query, mode: 'insensitive' } },
            { lastName: { contains: query, mode: 'insensitive' } },
            { bio: { contains: query, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true,
          banner: true,
          bio: true,
          reputation: true,
          isVerified: true,
          createdAt: true,
          _count: {
            select: {
              posts: true,
              followers: true,
              groupMemberships: true,
            },
          },
        },
        orderBy: [{ reputation: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.user.count({
        where: {
          isActive: true,
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { firstName: { contains: query, mode: 'insensitive' } },
            { lastName: { contains: query, mode: 'insensitive' } },
            { bio: { contains: query, mode: 'insensitive' } },
          ],
        },
      }),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

