/* eslint-disable prettier/prettier */
import { PrismaClient, VoteType } from '@prisma/client';

const prisma = new PrismaClient();

export class VotesService {
  // Vote on post
  async votePost(userId: string, postId: string, voteType: VoteType) {
    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    // Check existing vote
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    let reputationChange = 0;

    if (existingVote) {
      if (existingVote.type === voteType) {
        // Remove vote
        await prisma.vote.delete({
          where: {
            userId_postId: {
              userId,
              postId,
            },
          },
        });

        // Update post counts
        if (voteType === VoteType.UPVOTE) {
          await prisma.post.update({
            where: { id: postId },
            data: { upvoteCount: { decrement: 1 } },
          });
          reputationChange = -1;
        } else {
          await prisma.post.update({
            where: { id: postId },
            data: { downvoteCount: { decrement: 1 } },
          });
          reputationChange = +1; // Removing downvote increases reputation
        }
      } else {
        // Change vote type
        await prisma.vote.update({
          where: {
            userId_postId: {
              userId,
              postId,
            },
          },
          data: { type: voteType },
        });

        // Update post counts
        if (voteType === VoteType.UPVOTE) {
          await prisma.post.update({
            where: { id: postId },
            data: {
              upvoteCount: { increment: 1 },
              downvoteCount: { decrement: 1 },
            },
          });
          reputationChange = 2; // Changed from downvote to upvote
        } else {
          await prisma.post.update({
            where: { id: postId },
            data: {
              upvoteCount: { decrement: 1 },
              downvoteCount: { increment: 1 },
            },
          });
          reputationChange = -2; // Changed from upvote to downvote
        }
      }
    } else {
      // Create new vote
      await prisma.vote.create({
        data: {
          userId,
          postId,
          type: voteType,
        },
      });

      // Update post counts
      if (voteType === VoteType.UPVOTE) {
        await prisma.post.update({
          where: { id: postId },
          data: { upvoteCount: { increment: 1 } },
        });
        reputationChange = 1;
      } else {
        await prisma.post.update({
          where: { id: postId },
          data: { downvoteCount: { increment: 1 } },
        });
        reputationChange = -1;
      }
    }

    // Update post author's reputation
    if (reputationChange !== 0) {
      await this.updateUserReputation(post.authorId, reputationChange);
    }

    // Update post scores for ranking
    await this.updatePostScores(postId);

    // Get updated post counts and user vote status
    const updatedPost = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        upvoteCount: true,
        downvoteCount: true,
      },
    });

    const userVote = await prisma.vote.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    return {
      upvoteCount: updatedPost?.upvoteCount || 0,
      downvoteCount: updatedPost?.downvoteCount || 0,
      isUpvoted: userVote?.type === VoteType.UPVOTE,
      isDownvoted: userVote?.type === VoteType.DOWNVOTE,
    };
  }

  // Remove any existing vote from a post
  async removePostVote(userId: string, postId: string) {
    // Check if post exists
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });

    if (!post) {
      throw new Error('Bài viết không tồn tại');
    }

    // Check existing vote
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    if (!existingVote) {
      // No vote to remove, return current state
      const updatedPost = await prisma.post.findUnique({
        where: { id: postId },
        select: {
          upvoteCount: true,
          downvoteCount: true,
        },
      });

      return {
        upvoteCount: updatedPost?.upvoteCount || 0,
        downvoteCount: updatedPost?.downvoteCount || 0,
        isUpvoted: false,
        isDownvoted: false,
      };
    }

    let reputationChange = 0;

    // Remove the vote
    await prisma.vote.delete({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    // Update post counts
    if (existingVote.type === VoteType.UPVOTE) {
      await prisma.post.update({
        where: { id: postId },
        data: { upvoteCount: { decrement: 1 } },
      });
      reputationChange = -1;
    } else {
      await prisma.post.update({
        where: { id: postId },
        data: { downvoteCount: { decrement: 1 } },
      });
      reputationChange = +1; // Removing downvote increases reputation
    }

    // Update post author's reputation
    if (reputationChange !== 0) {
      await this.updateUserReputation(post.authorId, reputationChange);
    }

    // Update post scores for ranking
    await this.updatePostScores(postId);

    // Get updated post counts
    const updatedPost = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        upvoteCount: true,
        downvoteCount: true,
      },
    });

    return {
      upvoteCount: updatedPost?.upvoteCount || 0,
      downvoteCount: updatedPost?.downvoteCount || 0,
      isUpvoted: false,
      isDownvoted: false,
    };
  }

  // Vote on comment
  async voteComment(userId: string, commentId: string, voteType: VoteType) {
    // Check if comment exists
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { authorId: true },
    });

    if (!comment) {
      throw new Error('Comment không tồn tại');
    }

    // Check existing vote
    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    let reputationChange = 0;

    if (existingVote) {
      if (existingVote.type === voteType) {
        // Remove vote
        await prisma.vote.delete({
          where: {
            userId_commentId: {
              userId,
              commentId,
            },
          },
        });

        // Update comment counts
        if (voteType === VoteType.UPVOTE) {
          await prisma.comment.update({
            where: { id: commentId },
            data: { upvoteCount: { decrement: 1 } },
          });
          reputationChange = -1;
        } else {
          await prisma.comment.update({
            where: { id: commentId },
            data: { downvoteCount: { decrement: 1 } },
          });
          reputationChange = +1;
        }
      } else {
        // Change vote type
        await prisma.vote.update({
          where: {
            userId_commentId: {
              userId,
              commentId,
            },
          },
          data: { type: voteType },
        });

        // Update comment counts
        if (voteType === VoteType.UPVOTE) {
          await prisma.comment.update({
            where: { id: commentId },
            data: {
              upvoteCount: { increment: 1 },
              downvoteCount: { decrement: 1 },
            },
          });
          reputationChange = 2;
        } else {
          await prisma.comment.update({
            where: { id: commentId },
            data: {
              upvoteCount: { decrement: 1 },
              downvoteCount: { increment: 1 },
            },
          });
          reputationChange = -2;
        }
      }
    } else {
      // Create new vote
      await prisma.vote.create({
        data: {
          userId,
          commentId,
          type: voteType,
        },
      });

      // Update comment counts
      if (voteType === VoteType.UPVOTE) {
        await prisma.comment.update({
          where: { id: commentId },
          data: { upvoteCount: { increment: 1 } },
        });
        reputationChange = 1;
      } else {
        await prisma.comment.update({
          where: { id: commentId },
          data: { downvoteCount: { increment: 1 } },
        });
        reputationChange = -1;
      }
    }

    // Update comment author's reputation
    if (reputationChange !== 0) {
      await this.updateUserReputation(comment.authorId, reputationChange);
    }

    // Get updated comment counts and user vote status
    const updatedComment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: {
        upvoteCount: true,
        downvoteCount: true,
      },
    });

    const userVote = await prisma.vote.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    return {
      upvoteCount: updatedComment?.upvoteCount || 0,
      downvoteCount: updatedComment?.downvoteCount || 0,
      isUpvoted: userVote?.type === VoteType.UPVOTE,
      isDownvoted: userVote?.type === VoteType.DOWNVOTE,
    };
  }

  // Get user's vote on a post
  async getUserPostVote(userId: string, postId: string) {
    const vote = await prisma.vote.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    return {
      isUpvoted: vote?.type === VoteType.UPVOTE,
      isDownvoted: vote?.type === VoteType.DOWNVOTE,
    };
  }

  // Get user's vote on a comment
  async getUserCommentVote(userId: string, commentId: string) {
    const vote = await prisma.vote.findUnique({
      where: {
        userId_commentId: {
          userId,
          commentId,
        },
      },
    });

    return {
      isUpvoted: vote?.type === VoteType.UPVOTE,
      isDownvoted: vote?.type === VoteType.DOWNVOTE,
    };
  }

  // Update user reputation
  private async updateUserReputation(userId: string, change: number) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        reputation: {
          increment: change,
        },
      },
    });
  }

  // Update post scores for ranking
  private async updatePostScores(postId: string) {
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

  private calculateHotScore(post: {
    upvoteCount: number;
    downvoteCount: number;
    commentCount: number;
    createdAt: Date;
  }): number {
    const score = post.upvoteCount - post.downvoteCount;
    const order = Math.log10(Math.max(Math.abs(score), 1));
    const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
    
    const ageInHours = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
    const timeFactor = 1 / (1 + ageInHours / 12);
    const commentBoost = Math.log10(post.commentCount + 1) * 0.3;

    return sign * order * timeFactor + commentBoost;
  }

  private calculateRisingScore(post: {
    upvoteCount: number;
    downvoteCount: number;
    commentCount: number;
    createdAt: Date;
  }): number {
    const ageInHours = (Date.now() - post.createdAt.getTime()) / (1000 * 60 * 60);
    
    if (ageInHours > 24) return 0;

    const score = post.upvoteCount - post.downvoteCount;
    const velocity = (score + post.commentCount) / Math.max(ageInHours, 0.1);

    return velocity;
  }
}

