/* eslint-disable prettier/prettier */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CommentsService {
  // Create comment
  async createComment(data: {
    content: string;
    authorId: string;
    postId: string;
    parentId?: string;
    media?: Array<{ url: string; mediaType: 'IMAGE' | 'VIDEO' | 'AUDIO' }>;
  }) {
    // Verify post exists
    const post = await prisma.post.findUnique({
      where: { id: data.postId },
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    // If parentId provided, verify parent comment exists
    if (data.parentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: data.parentId },
      });

      if (!parentComment) {
        throw new Error('Comment cha không tồn tại');
      }
    }

    const comment = await prisma.comment.create({
      data: {
        content: data.content,
        authorId: data.authorId,
        postId: data.postId,
        parentId: data.parentId,
        media: data.media
          ? {
              create: data.media,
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
        media: true,
      },
    });

    // Update post comment count
    await prisma.post.update({
      where: { id: data.postId },
      data: { commentCount: { increment: 1 } },
    });

    return comment;
  }

  // Get comments for a post with nested replies
  async getPostComments(postId: string, page = 1, limit = 10, userId?: string) {
    console.log('🔍 CommentsService.getPostComments called with:', { postId, page, limit, userId });
    
    const skip = (page - 1) * limit;

    // Get top-level comments (no parent)
    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: {
          postId,
          parentId: null,
          isDeleted: false,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
              reputation: true,
            },
          },
          media: true,
          votes: userId ? {
            where: {
              userId: userId,
            },
            select: {
              type: true,
            },
          } : false,
          _count: {
            select: {
              replies: true,
              votes: true,
            },
          },
        },
        orderBy: [{ upvoteCount: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.comment.count({
        where: {
          postId,
          parentId: null,
          isDeleted: false,
        },
      }),
    ]);

    // Load first level of replies for each comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await prisma.comment.findMany({
          where: {
            parentId: comment.id,
            isDeleted: false,
          },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                avatar: true,
                reputation: true,
              },
            },
            media: true,
            votes: userId ? {
              where: {
                userId: userId,
              },
              select: {
                type: true,
              },
            } : false,
            _count: {
              select: {
                replies: true,
                votes: true,
              },
            },
          },
          orderBy: [{ createdAt: 'asc' }],
          take: 10, // Load first 10 replies
        });

        // Map vote status for comment
        const commentVote = comment.votes && comment.votes.length > 0 ? comment.votes[0] : null;
        const commentWithVoteStatus = {
          ...comment,
          isUpvoted: commentVote?.type === 'UPVOTE',
          isDownvoted: commentVote?.type === 'DOWNVOTE',
          replies: replies.map(reply => {
            const replyVote = reply.votes && reply.votes.length > 0 ? reply.votes[0] : null;
            return {
              ...reply,
              isUpvoted: replyVote?.type === 'UPVOTE',
              isDownvoted: replyVote?.type === 'DOWNVOTE',
            };
          }),
        };

        return commentWithVoteStatus;
      })
    );

    console.log('📝 CommentsService returning:', { 
      commentsCount: commentsWithReplies.length, 
      total, 
      postId 
    });

    return {
      comments: commentsWithReplies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get replies for a comment (for "load more replies")
  async getCommentReplies(commentId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [replies, total] = await Promise.all([
      prisma.comment.findMany({
        where: {
          parentId: commentId,
          isDeleted: false,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              avatar: true,
              reputation: true,
            },
          },
          media: true,
          _count: {
            select: {
              replies: true,
              votes: true,
            },
          },
        },
        orderBy: [{ createdAt: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.comment.count({
        where: {
          parentId: commentId,
          isDeleted: false,
        },
      }),
    ]);

    return {
      replies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get comment by ID
  async getCommentById(commentId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
            reputation: true,
          },
        },
        media: true,
        post: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            replies: true,
            votes: true,
          },
        },
      },
    });

    if (!comment) {
      throw new Error('Comment không tồn tại');
    }

    return comment;
  }

  // Update comment
  async updateComment(commentId: string, userId: string, content: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true },
    });

    if (!comment) {
      throw new Error('Comment không tồn tại');
    }

    if (comment.authorId !== userId) {
      throw new Error('Bạn không có quyền chỉnh sửa comment này');
    }

    return await prisma.comment.update({
      where: { id: commentId },
      data: { content },
    });
  }

  // Delete comment
  async deleteComment(commentId: string, userId: string) {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true, postId: true },
    });

    if (!comment) {
      throw new Error('Comment không tồn tại');
    }

    if (comment.authorId !== userId) {
      throw new Error('Bạn không có quyền xóa comment này');
    }

    // Soft delete
    await prisma.comment.update({
      where: { id: commentId },
      data: { isDeleted: true },
    });

    // Update post comment count
    await prisma.post.update({
      where: { id: comment.postId },
      data: { commentCount: { decrement: 1 } },
    });

    return { message: 'Comment đã được xóa' };
  }
}

