/* eslint-disable prettier/prettier */
import { PrismaClient, VoteType } from '@prisma/client';
import bcrypt from 'bcryptjs';
import emailService from '@/lib/email';

const prisma = new PrismaClient();

export class UsersService {
  // Record a profile visit
  async recordProfileVisit(viewerId: string, usernameToView: string) {
    const viewedUser = await prisma.user.findUnique({
      where: { username: usernameToView },
      select: { id: true },
    });

    if (!viewedUser) {
      throw new Error('Người dùng không tồn tại');
    }

    if (viewedUser.id === viewerId) {
      return { message: 'Bỏ qua: người dùng tự xem hồ sơ của mình' };
    }

    await prisma.userProfileView.create({
      data: {
        viewerId,
        viewedUserId: viewedUser.id,
      },
    });

    return { message: 'Đã ghi nhận lượt truy cập hồ sơ' };
  }
  // Get user profile with statistics
  async getUserProfile(username: string, requestUserId?: string) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        email: requestUserId ? true : false, // Only show email if viewing own profile
        phone: requestUserId ? true : false,
        avatar: true,
        banner: true,
        bio: true,
        reputation: true,
        isVerified: true,
        createdAt: true,
        _count: {
          select: {
            posts: true,
            comments: true,
            followers: true,
            follows: true,
            groupMemberships: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('Người dùng không tồn tại');
    }

    // Calculate account age in days
    const accountAge = Math.floor(
      (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    return {
      ...user,
      accountAge,
      stats: {
        totalPosts: user._count.posts,
        totalComments: user._count.comments,
        followers: user._count.followers,
        following: user._count.follows,
        groupsJoined: user._count.groupMemberships,
      },
    };
  }

  // Get user posts with sorting
  async getUserPosts(
    username: string,
    sort: 'newest' | 'oldest' | 'top' = 'newest',
    page = 1,
    limit = 20
  ) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!user) {
      throw new Error('Người dùng không tồn tại');
    }

    const orderBy: any = {};
    if (sort === 'newest') {
      orderBy.createdAt = 'desc';
    } else if (sort === 'oldest') {
      orderBy.createdAt = 'asc';
    } else if (sort === 'top') {
      orderBy.upvoteCount = 'desc';
    }

    const posts = await prisma.post.findMany({
      where: {
        authorId: user.id,
        isDeleted: false,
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
        _count: {
          select: {
            comments: true,
            votes: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.post.count({
      where: {
        authorId: user.id,
        isDeleted: false,
      },
    });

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

  // Get user comments
  async getUserComments(username: string, page = 1, limit = 20) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!user) {
      throw new Error('Người dùng không tồn tại');
    }

    const comments = await prisma.comment.findMany({
      where: {
        authorId: user.id,
        isDeleted: false,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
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
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.comment.count({
      where: {
        authorId: user.id,
        isDeleted: false,
      },
    });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get saved posts
  async getSavedPosts(userId: string, page = 1, limit = 20) {
    const savedPosts = await prisma.savedPost.findMany({
      where: { userId },
      include: {
        post: {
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
            _count: {
              select: {
                comments: true,
                votes: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.savedPost.count({
      where: { userId },
    });

    return {
      posts: savedPosts.map((sp) => sp.post),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get post history (viewed posts)
  async getPostHistory(userId: string, page = 1, limit = 20) {
    const views = await prisma.postView.findMany({
      where: { userId },
      include: {
        post: {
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
            _count: {
              select: {
                comments: true,
                votes: true,
              },
            },
          },
        },
      },
      orderBy: {
        viewedAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.postView.count({
      where: { userId },
    });

    return {
      posts: views.map((v) => ({ ...v.post, viewedAt: v.viewedAt })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get upvoted posts
  async getUpvotedPosts(userId: string, page = 1, limit = 20) {
    const votes = await prisma.vote.findMany({
      where: {
        userId,
        type: VoteType.UPVOTE,
        postId: { not: null },
      },
      include: {
        post: {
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
            _count: {
              select: {
                comments: true,
                votes: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.vote.count({
      where: {
        userId,
        type: VoteType.UPVOTE,
        postId: { not: null },
      },
    });

    return {
      posts: votes.map((v) => v.post).filter(Boolean),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get downvoted posts
  async getDownvotedPosts(userId: string, page = 1, limit = 20) {
    const votes = await prisma.vote.findMany({
        where: {
        userId,
        type: VoteType.DOWNVOTE,
        postId: { not: null },
        },
        include: {
        post: {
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
          _count: {
            select: {
                comments: true,
                votes: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.vote.count({
        where: {
        userId,
        type: VoteType.DOWNVOTE,
        postId: { not: null },
      },
    });

    return {
      posts: votes.map((v) => v.post).filter(Boolean),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Update avatar
  async updateAvatar(userId: string, avatarUrl: string) {
    return await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
      select: {
        id: true,
        username: true,
        avatar: true,
      },
    });
  }

  // Update banner
  async updateBanner(userId: string, bannerUrl: string) {
    return await prisma.user.update({
      where: { id: userId },
      data: { banner: bannerUrl },
      select: {
        id: true,
        username: true,
        banner: true,
      },
    });
  }

  // Update profile info
  async updateProfile(
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      bio?: string;
      phone?: string;
    }
  ) {
    return await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        bio: true,
        phone: true,
      },
    });
  }

  // Request email change (send verification code)
  async requestEmailChange(userId: string, newEmail: string) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: newEmail },
    });

    if (existingUser) {
      throw new Error('Email đã được sử dụng');
    }

    // Generate verification code
    const code = emailService.generateVerificationCode();

    // Save verification code to database
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await prisma.verificationCode.create({
      data: {
        code,
        type: 'EMAIL_CHANGE',
        userId,
        expiresAt,
      },
    });

    // Send email
    await emailService.sendEmailChangeVerification(newEmail, code);

    return { message: 'Mã xác minh đã được gửi đến email mới' };
  }

  // Verify email change
  async verifyEmailChange(userId: string, code: string, newEmail: string) {
    const verification = await prisma.verificationCode.findFirst({
      where: {
        userId,
        code,
        type: 'EMAIL_CHANGE',
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verification) {
      throw new Error('Mã xác minh không hợp lệ hoặc đã hết hạn');
    }

    // Update user email
    const user = await prisma.user.update({
      where: { id: userId },
      data: { email: newEmail },
      select: {
        id: true,
        username: true,
        email: true,
      },
    });

    // Mark verification code as used
    await prisma.verificationCode.update({
      where: { id: verification.id },
      data: { isUsed: true },
    });

    return user;
  }

  // Change password
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      throw new Error('Người dùng không tồn tại');
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new Error('Mật khẩu cũ không đúng');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    return { message: 'Đổi mật khẩu thành công' };
  }

  // Forgot password - request reset code
  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      throw new Error('Email không tồn tại trong hệ thống');
    }

    // Generate verification code
    const code = emailService.generateVerificationCode();

    // Save verification code
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await prisma.verificationCode.create({
      data: {
        code,
        type: 'PASSWORD_RESET',
        userId: user.id,
        expiresAt,
      },
    });

    // Send email
    await emailService.sendPasswordResetEmail(email, code);

    return { message: 'Mã xác minh đã được gửi đến email của bạn' };
  }

  // Verify reset code and change password
  async resetPassword(email: string, code: string, newPassword: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (!user) {
      throw new Error('Email không tồn tại');
    }

    const verification = await prisma.verificationCode.findFirst({
      where: {
        userId: user.id,
        code,
        type: 'PASSWORD_RESET',
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!verification) {
      throw new Error('Mã xác minh không hợp lệ hoặc đã hết hạn');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    // Mark verification code as used
    await prisma.verificationCode.update({
      where: { id: verification.id },
      data: { isUsed: true },
    });

    return { message: 'Đặt lại mật khẩu thành công' };
  }

  // Follow user
  async followUser(followerId: string, usernameToFollow: string) {
    const userToFollow = await prisma.user.findUnique({
      where: { username: usernameToFollow },
      select: { id: true },
    });

    if (!userToFollow) {
      throw new Error('Người dùng không tồn tại');
    }

    if (followerId === userToFollow.id) {
      throw new Error('Không thể theo dõi chính mình');
    }

    const follow = await prisma.follow.create({
      data: {
        followerId,
        followingId: userToFollow.id,
      },
    });

    return follow;
  }

  // Unfollow user
  async unfollowUser(followerId: string, usernameToUnfollow: string) {
    const userToUnfollow = await prisma.user.findUnique({
      where: { username: usernameToUnfollow },
      select: { id: true },
    });

    if (!userToUnfollow) {
      throw new Error('Người dùng không tồn tại');
    }

    await prisma.follow.deleteMany({
      where: {
        followerId,
        followingId: userToUnfollow.id,
      },
    });

    return { message: 'Đã bỏ theo dõi' };
  }

  // Check if user is following another user
  async isFollowing(followerId: string, usernameToCheck: string) {
    const userToCheck = await prisma.user.findUnique({
      where: { username: usernameToCheck },
      select: { id: true },
    });

    if (!userToCheck) {
      throw new Error('Người dùng không tồn tại');
    }

    const follow = await prisma.follow.findFirst({
      where: {
        followerId,
        followingId: userToCheck.id,
      },
    });

    return { isFollowing: !!follow };
  }
}
