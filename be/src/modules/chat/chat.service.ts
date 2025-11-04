/* eslint-disable prettier/prettier */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ChatService {
  // Create or get existing private chat room between two users
  async createPrivateChat(userId1: string, userId2: string) {
    // Check if chat room already exists between these two users
    const existingRoom = await prisma.chatRoom.findFirst({
      where: {
        isGroup: false,
        members: {
          every: {
            userId: {
              in: [userId1, userId2],
            },
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (existingRoom) {
      return existingRoom;
    }

    // Create new chat room
    const chatRoom = await prisma.chatRoom.create({
      data: {
        isGroup: false,
        creatorId: userId1,
        members: {
          create: [
            { userId: userId1 },
            { userId: userId2 },
          ],
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    return chatRoom;
  }

  // Create chat room by username
  async createChatByUsername(currentUserId: string, username: string) {
    const targetUser = await prisma.user.findUnique({
      where: { username },
      select: { id: true },
    });

    if (!targetUser) {
      throw new Error('Người dùng không tồn tại');
    }

    if (targetUser.id === currentUserId) {
      throw new Error('Không thể tạo phòng chat với chính mình');
    }

    return await this.createPrivateChat(currentUserId, targetUser.id);
  }

  // Get user's chat rooms
  async getUserChatRooms(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [chatRooms, total] = await Promise.all([
      prisma.chatRoom.findMany({
        where: {
          members: {
            some: {
              userId,
            },
          },
        },
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                },
              },
            },
          },
          messages: {
            take: 1,
            orderBy: { createdAt: 'desc' },
            include: {
              sender: {
                select: {
                  id: true,
                  username: true,
                  avatar: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.chatRoom.count({
        where: {
          members: {
            some: {
              userId,
            },
          },
        },
      }),
    ]);

    return {
      chatRooms,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Send message
  async sendMessage(userId: string, chatRoomId: string, content: string) {
    // Verify user is member of chat room
    const membership = await prisma.chatMember.findUnique({
      where: {
        userId_chatRoomId: {
          userId,
          chatRoomId,
        },
      },
    });

    if (!membership) {
      throw new Error('Bạn không phải thành viên của phòng chat này');
    }

    const message = await prisma.message.create({
      data: {
        content,
        senderId: userId,
        chatRoomId,
      },
      include: {
        sender: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    // Update chat room updated time
    await prisma.chatRoom.update({
      where: { id: chatRoomId },
      data: { updatedAt: new Date() },
    });

    return message;
  }

  // Get chat room messages
  async getChatMessages(userId: string, chatRoomId: string, page = 1, limit = 50) {
    // Verify user is member
    const membership = await prisma.chatMember.findUnique({
      where: {
        userId_chatRoomId: {
          userId,
          chatRoomId,
        },
      },
    });

    if (!membership) {
      throw new Error('Bạn không phải thành viên của phòng chat này');
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { chatRoomId },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.message.count({ where: { chatRoomId } }),
    ]);

    return {
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

