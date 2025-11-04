/* eslint-disable prettier/prettier */
import { PrismaClient, NotificationType } from '@prisma/client';

const prisma = new PrismaClient();

async function seedNotifications() {
  try {
    // Get a user to create notifications for
    const user = await prisma.user.findFirst();
    
    if (!user) {
      console.log('No user found. Please create a user first.');
      return;
    }

    console.log(`Creating notifications for user: ${user.username}`);

    // Create sample notifications
    const notifications = [
      {
        type: NotificationType.NEW_POST,
        title: 'Bài viết mới trong nhóm',
        message: 'Có bài viết mới trong nhóm r/programming mà bạn đang theo dõi',
        userId: user.id,
        data: { groupId: 'sample-group', postId: 'sample-post' }
      },
      {
        type: NotificationType.NEW_COMMENT,
        title: 'Bình luận mới',
        message: 'user123 đã bình luận vào bài viết của bạn',
        userId: user.id,
        data: { commentId: 'sample-comment', postId: 'sample-post' }
      },
      {
        type: NotificationType.VOTE,
        title: 'Bài viết được vote',
        message: 'Bài viết của bạn đã nhận được 5 upvotes mới',
        userId: user.id,
        data: { postId: 'sample-post', voteCount: 5 }
      },
      {
        type: NotificationType.FOLLOW,
        title: 'Người dùng mới theo dõi',
        message: 'user456 đã bắt đầu theo dõi bạn',
        userId: user.id,
        data: { followerId: 'user456' }
      },
      {
        type: NotificationType.MENTION,
        title: 'Được nhắc đến',
        message: 'Bạn được nhắc đến trong bình luận của user789',
        userId: user.id,
        data: { commentId: 'sample-comment', mentionedBy: 'user789' }
      },
      {
        type: NotificationType.SYSTEM,
        title: 'Cập nhật hệ thống',
        message: 'Hệ thống đã được cập nhật với các tính năng mới',
        userId: user.id,
        data: { version: '1.2.0' }
      }
    ];

    // Create notifications
    for (const notification of notifications) {
      await prisma.notification.create({
        data: notification
      });
    }

    console.log(`Created ${notifications.length} sample notifications`);
  } catch (error) {
    console.error('Error seeding notifications:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedNotifications();
