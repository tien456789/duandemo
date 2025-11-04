/* eslint-disable prettier/prettier */
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

export class PostsService {
  // Create post
  async createPost(data: {
    title: string;
    content?: string;
    url?: string;
    authorId: string;
    groupId?: string;
    media?: Array<{ url: string; mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO'; order: number }>;
  }) {
    const post = await prisma.post.create({
      data: {
        title: data.title,
        content: data.content,
        url: data.url,
        authorId: data.authorId,
        groupId: data.groupId,
        media: data.media
          ? {
              create: data.media.map((m) => ({
                url: m.url,
                mediaType: m.mediaType,
                order: m.order
              })),
            }
          : undefined,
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
        media: true,
      },
    });

    // Update hot score and rising score
    await this.updatePostScores(post.id);

    return post;
  }

  // Get post by ID with view tracking
  async getPostById(postId: string, userId?: string) {
    const post = await prisma.post.findFirst({
      where: {
        id: postId,
        isDeleted: false,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true,
            bio: true,
            reputation: true,
            createdAt: true,
          },
        },
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            avatar: true,
            banner: true,
            isPublic: true,
            weeklyViews: true,
            createdAt: true,
            _count: {
              select: {
                members: true,
                posts: true,
              },
            },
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
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    // Check user vote and save status if user is logged in
    let isUpvoted = false;
    let isDownvoted = false;
    let isSaved = false;
    
    if (userId) {
      const vote = await prisma.vote.findUnique({
        where: { userId_postId: { userId, postId } },
        select: { type: true },
      });
      
      if (vote) {
        isUpvoted = vote.type === 'UPVOTE';
        isDownvoted = vote.type === 'DOWNVOTE';
      }
      
      // Check if post is saved
      const savedPost = await prisma.savedPost.findUnique({
        where: { userId_postId: { userId, postId } },
      });
      isSaved = !!savedPost;
    }

    return { 
      ...post, 
      isUpvoted, 
      isDownvoted, 
      isSaved 
    } as any;
  }

  // Get posts feed with various sorting algorithms
  async getFeed(options: {
    sort?: 'hot' | 'new' | 'top' | 'rising';
    timeRange?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
    page?: number;
    limit?: number;
    userId?: string;
  }) {
    const {
      sort = 'hot',
      timeRange = 'day',
      page = 1,
      limit = 20,
      userId,
    } = options;

    const skip = (page - 1) * limit;
    
    // Time range filter
    const timeFilter = this.getTimeRangeFilter(timeRange);

    const where: Prisma.PostWhereInput = {
      isDeleted: false,
      isPublished: true,
      createdAt: timeFilter,
    };

    let orderBy: Prisma.PostOrderByWithRelationInput[] = [];

    switch (sort) {
      case 'hot':
        // Hot: Sorted by hotScore
        orderBy = [{ hotScore: 'desc' }, { createdAt: 'desc' }];
        break;
      case 'new':
        // New: Recent posts with high engagement
        orderBy = [{ createdAt: 'desc' }];
        break;
      case 'top':
        // Top: Most upvoted
        orderBy = [{ upvoteCount: 'desc' }, { createdAt: 'desc' }];
        break;
      case 'rising':
        // Rising: Fast growing posts
        orderBy = [{ risingScore: 'desc' }, { createdAt: 'desc' }];
        break;
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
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
        orderBy,
        skip,
        take: limit,
      }),
      prisma.post.count({ where }),
    ]);

    // Annotate vote status and group membership if userId provided
    let annotatedPosts = posts as any[];
    if (userId) {
      const votes = await prisma.vote.findMany({
        where: { userId, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true, type: true },
      });

      const savedPosts = await prisma.savedPost.findMany({
        where: { userId, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true },
      });

      // Get group memberships for posts with groups
      const groupIds = posts.filter(p => p.group).map(p => p.group!.id);
      const groupMemberships = groupIds.length > 0 ? await prisma.groupMember.findMany({
        where: { 
          userId, 
          groupId: { in: groupIds } 
        },
        select: { groupId: true },
      }) : [];

      const likedMap = new Map(votes.map((v) => [v.postId, v.type]));
      const savedMap = new Set(savedPosts.map((s) => s.postId));
      const groupMembershipMap = new Set(groupMemberships.map((m) => m.groupId));

      annotatedPosts = posts.map((p) => ({
        ...p,
        isUpvoted: likedMap.get(p.id) === 'UPVOTE',
        isDownvoted: likedMap.get(p.id) === 'DOWNVOTE',
        isSaved: savedMap.has(p.id),
        group: p.group ? {
          ...p.group,
          isJoined: groupMembershipMap.has(p.group.id)
        } : p.group,
      }));
    }

    return {
      posts: annotatedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get personalized feed for user (based on followed users and joined groups)
  async getPersonalizedFeed(userId: string, page = 1, limit = 20) {
    // Get user's followed users
    const follows = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });

    const followedUserIds = follows.map((f) => f.followingId);

    // Get user's joined groups
    const groupMemberships = await prisma.groupMember.findMany({
      where: { userId },
      select: { groupId: true },
    });

    const joinedGroupIds = groupMemberships.map((gm) => gm.groupId);

    const skip = (page - 1) * limit;

    // Get posts from followed users or joined groups
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          isDeleted: false,
          isPublished: true,
          OR: [
            { authorId: { in: followedUserIds } },
            { groupId: { in: joinedGroupIds } },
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
            { authorId: { in: followedUserIds } },
            { groupId: { in: joinedGroupIds } },
          ],
        },
      }),
    ]);

    // Annotate isLiked for this user
    const votes = await prisma.vote.findMany({
      where: { userId, postId: { in: posts.map((p) => p.id) } },
      select: { postId: true, type: true },
    });
    const likedMap = new Map(votes.map((v) => [v.postId, v.type === 'UPVOTE']));

    return {
      posts: posts.map((p) => ({ ...p, isLiked: likedMap.get(p.id) === true })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get recommended posts for new users or users without preferences
  async getRecommendedPosts(userId?: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    // Get posts sorted by engagement metrics (hot, trending)
    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          isDeleted: false,
          isPublished: true,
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
        orderBy: [
          { hotScore: 'desc' },
          { upvoteCount: 'desc' },
          { viewCount: 'desc' },
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      prisma.post.count({
        where: {
          isDeleted: false,
          isPublished: true,
        },
      }),
    ]);

    // Annotate vote status and group membership if userId provided
    let annotatedPosts = posts as any[];
    if (userId) {
      const votes = await prisma.vote.findMany({
        where: { userId, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true, type: true },
      });

      const savedPosts = await prisma.savedPost.findMany({
        where: { userId, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true },
      });

      // Get group memberships for posts with groups
      const groupIds = posts.filter(p => p.group).map(p => p.group!.id);
      const groupMemberships = groupIds.length > 0 ? await prisma.groupMember.findMany({
        where: { 
          userId, 
          groupId: { in: groupIds } 
        },
        select: { groupId: true },
      }) : [];

      const likedMap = new Map(votes.map((v) => [v.postId, v.type]));
      const savedMap = new Set(savedPosts.map((s) => s.postId));
      const groupMembershipMap = new Set(groupMemberships.map((m) => m.groupId));

      annotatedPosts = posts.map((p) => ({
        ...p,
        isUpvoted: likedMap.get(p.id) === 'UPVOTE',
        isDownvoted: likedMap.get(p.id) === 'DOWNVOTE',
        isSaved: savedMap.has(p.id),
        group: p.group ? {
          ...p.group,
          isJoined: groupMembershipMap.has(p.group.id)
        } : p.group,
      }));
    }

    return {
      posts: annotatedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get posts by group
  async getGroupPosts(
    groupId: string,
    sort: 'hot' | 'new' | 'top' | 'rising' = 'top',
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;

    let orderBy: Prisma.PostOrderByWithRelationInput[] = [];

    switch (sort) {
      case 'hot':
        orderBy = [{ hotScore: 'desc' }, { createdAt: 'desc' }];
        break;
      case 'new':
        orderBy = [{ createdAt: 'desc' }];
        break;
      case 'top':
        orderBy = [{ upvoteCount: 'desc' }, { createdAt: 'desc' }];
        break;
      case 'rising':
        orderBy = [{ risingScore: 'desc' }, { createdAt: 'desc' }];
        break;
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where: {
          groupId,
          isDeleted: false,
          isPublished: true,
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
        orderBy,
        skip,
        take: limit,
      }),
      prisma.post.count({
        where: {
          groupId,
          isDeleted: false,
          isPublished: true,
        },
      }),
    ]);

    // Note: group list doesn't know current user; keep as-is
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

  // Update post
  async updatePost(
    postId: string,
    userId: string,
    data: {
      title?: string;
      content?: string;
      url?: string;
    }
  ) {
    // Check if user owns the post
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    if (post.authorId !== userId) {
      throw new Error('Bạn không có quyền chỉnh sửa bài viết này');
    }

    return await prisma.post.update({
      where: { id: postId },
      data,
    });
  }

  // Delete post
  async deletePost(postId: string, userId: string) {
    // Check if user owns the post
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    if (post.authorId !== userId) {
      throw new Error('Bạn không có quyền xóa bài viết này');
    }

    return await prisma.post.update({
      where: { id: postId },
      data: { isDeleted: true },
    });
  }

  // Increment post view count (public - for anonymous users)
  async incrementPostView(postId: string, userId?: string) {
    // Update view count
    await prisma.post.update({
      where: { id: postId },
      data: { viewCount: { increment: 1 } },
    });

    // If user is logged in, create a view record
    if (userId) {
      await prisma.postView.create({
        data: {
          userId,
          postId,
        },
      });
    }
  }

  // Save/unsave post
  async toggleSavePost(userId: string, postId: string) {
    const existing = await prisma.savedPost.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (existing) {
      await prisma.savedPost.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      return { saved: false };
    } else {
      await prisma.savedPost.create({
        data: {
          userId,
          postId,
        },
      });
      return { saved: true };
    }
  }

  // Calculate and update post scores
  async updatePostScores(postId: string) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        createdAt: true,
        upvoteCount: true,
        downvoteCount: true,
        commentCount: true,
        viewCount: true,
      },
    });

    if (!post) return;

    const hotScore = this.calculateHotScore(post);
    const risingScore = this.calculateRisingScore(post);

    await prisma.post.update({
      where: { id: postId },
      data: {
        hotScore,
        risingScore,
      },
    });
  }

  // Reddit's Hot ranking algorithm
  private calculateHotScore(post: {
    upvoteCount: number;
    downvoteCount: number;
    commentCount: number;
    createdAt: Date;
  }): number {
    const score = post.upvoteCount - post.downvoteCount;
    const order = Math.log10(Math.max(Math.abs(score), 1));
    const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
    
    // Time decay: newer posts get higher scores
    const ageInHours = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
    const timeFactor = 1 / (1 + ageInHours / 12); // Decay over 12 hours

    // Comment boost
    const commentBoost = Math.log10(post.commentCount + 1) * 0.3;

    return sign * order * timeFactor + commentBoost;
  }

  // Rising score: based on recent engagement velocity
  private calculateRisingScore(post: {
    upvoteCount: number;
    downvoteCount: number;
    commentCount: number;
    createdAt: Date;
  }): number {
    const ageInHours = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
    
    // Only consider posts from last 24 hours for rising
    if (ageInHours > 24) return 0;

    const score = post.upvoteCount - post.downvoteCount;
    const velocity = (score + post.commentCount) / Math.max(ageInHours, 0.1);

    return velocity;
  }

  // Time range filter helper
  private getTimeRangeFilter(timeRange: string): Prisma.DateTimeFilter | undefined {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case 'hour':
        startDate = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
      default:
        return undefined;
    }

    return { gte: startDate };
  }

  // Background job to update all post scores (should be run periodically)
  async updateAllPostScores() {
    const recentPosts = await prisma.post.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
        isDeleted: false,
      },
      select: { id: true },
    });

    for (const post of recentPosts) {
      await this.updatePostScores(post.id);
    }
  }
}
