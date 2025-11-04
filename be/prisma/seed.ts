/* eslint-disable prettier/prettier */
import { PrismaClient, VoteType, NotificationType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  
  // Delete in correct order to avoid foreign key constraints
  await prisma.message.deleteMany();
  await prisma.chatMember.deleteMany();
  await prisma.chatRoom.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.verificationCode.deleteMany();
  await prisma.postView.deleteMany();
  await prisma.savedPost.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.commentMedia.deleteMany();
  
  // Delete replies first (comments with parentId)
  await prisma.comment.deleteMany({
    where: {
      parentId: { not: null }
    }
  });
  
  // Then delete main comments
  await prisma.comment.deleteMany();
  
  await prisma.postMedia.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.group.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.mediaFile.deleteMany();
  await prisma.user.deleteMany();

  // Hash password for all users
  const hashedPassword = await bcrypt.hash('password123', 12);

  // Create 5 users
  console.log('👥 Creating users...');
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@example.com',
        username: 'alice_dev',
        password: hashedPassword,
        firstName: 'Alice',
        lastName: 'Johnson',
        bio: 'Software developer and tech enthusiast 💻',
        avatar: 'https://i.pravatar.cc/150?img=1',
        banner: 'https://picsum.photos/1200/400?random=1',
        reputation: 150,
        isVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob@example.com',
        username: 'bob_tech',
        password: hashedPassword,
        firstName: 'Bob',
        lastName: 'Smith',
        bio: 'Full-stack engineer | React & Node.js',
        avatar: 'https://i.pravatar.cc/150?img=2',
        banner: 'https://picsum.photos/1200/400?random=2',
        reputation: 230,
        isVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'charlie@example.com',
        username: 'charlie_code',
        password: hashedPassword,
        firstName: 'Charlie',
        lastName: 'Brown',
        bio: 'Backend developer | Python & Go enthusiast 🐍',
        avatar: 'https://i.pravatar.cc/150?img=3',
        banner: 'https://picsum.photos/1200/400?random=3',
        reputation: 180,
        isVerified: false,
      },
    }),
    prisma.user.create({
      data: {
        email: 'diana@example.com',
        username: 'diana_design',
        password: hashedPassword,
        firstName: 'Diana',
        lastName: 'Martinez',
        bio: 'UI/UX Designer | Creative mind 🎨',
        avatar: 'https://i.pravatar.cc/150?img=4',
        banner: 'https://picsum.photos/1200/400?random=4',
        reputation: 195,
        isVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'evan@example.com',
        username: 'evan_data',
        password: hashedPassword,
        firstName: 'Evan',
        lastName: 'Wilson',
        bio: 'Data scientist | ML & AI researcher 🤖',
        avatar: 'https://i.pravatar.cc/150?img=5',
        banner: 'https://picsum.photos/1200/400?random=5',
        reputation: 270,
        isVerified: true,
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create follows
  console.log('🤝 Creating follows...');
  await Promise.all([
    prisma.follow.create({ data: { followerId: users[0].id, followingId: users[1].id } }),
    prisma.follow.create({ data: { followerId: users[0].id, followingId: users[2].id } }),
    prisma.follow.create({ data: { followerId: users[1].id, followingId: users[0].id } }),
    prisma.follow.create({ data: { followerId: users[1].id, followingId: users[4].id } }),
    prisma.follow.create({ data: { followerId: users[2].id, followingId: users[3].id } }),
    prisma.follow.create({ data: { followerId: users[3].id, followingId: users[0].id } }),
    prisma.follow.create({ data: { followerId: users[4].id, followingId: users[1].id } }),
    prisma.follow.create({ data: { followerId: users[4].id, followingId: users[2].id } }),
  ]);

  // Create 5 groups
  console.log('🏘️  Creating groups...');
  const groups = await Promise.all([
    prisma.group.create({
      data: {
        name: 'JavaScript Developers',
        description: 'A community for JavaScript developers to share knowledge and discuss best practices',
        avatar: 'https://picsum.photos/200?random=10',
        banner: 'https://picsum.photos/1200/400?random=10',
        isPublic: true,
        weeklyViews: 523,
        creatorId: users[0].id,
      },
    }),
    prisma.group.create({
      data: {
        name: 'React Masters',
        description: 'Advanced React patterns, hooks, and performance optimization',
        avatar: 'https://picsum.photos/200?random=11',
        banner: 'https://picsum.photos/1200/400?random=11',
        isPublic: true,
        weeklyViews: 789,
        creatorId: users[1].id,
      },
    }),
    prisma.group.create({
      data: {
        name: 'Python Community',
        description: 'Everything Python - from basics to advanced topics',
        avatar: 'https://picsum.photos/200?random=12',
        banner: 'https://picsum.photos/1200/400?random=12',
        isPublic: true,
        weeklyViews: 654,
        creatorId: users[2].id,
      },
    }),
    prisma.group.create({
      data: {
        name: 'UI/UX Design Hub',
        description: 'Design inspiration, critique, and discussion',
        avatar: 'https://picsum.photos/200?random=13',
        banner: 'https://picsum.photos/1200/400?random=13',
        isPublic: true,
        weeklyViews: 445,
        creatorId: users[3].id,
      },
    }),
    prisma.group.create({
      data: {
        name: 'Machine Learning',
        description: 'ML algorithms, AI research, and data science',
        avatar: 'https://picsum.photos/200?random=14',
        banner: 'https://picsum.photos/1200/400?random=14',
        isPublic: false,
        weeklyViews: 892,
        creatorId: users[4].id,
      },
    }),
  ]);

  console.log(`✅ Created ${groups.length} groups`);

  // Add all users to all groups
  console.log('👥 Adding users to groups...');
  const groupMemberships: Array<{
    userId: string;
    groupId: string;
    role: 'ADMIN' | 'MEMBER';
  }> = [];
  for (const user of users) {
    for (const group of groups) {
      const isCreator = group.creatorId === user.id;
      groupMemberships.push({
        userId: user.id,
        groupId: group.id,
        role: isCreator ? 'ADMIN' : 'MEMBER',
      });
    }
  }
  await prisma.groupMember.createMany({ data: groupMemberships });

  // Create posts
  console.log('📝 Creating posts...');
  const posts: any[] = [];

  // HOT POSTS - High engagement, recent (10 posts)
  console.log('🔥 Creating HOT posts...');
  const hotPosts: any[] = [];
  for (let i = 0; i < 10; i++) {
    const post = await prisma.post.create({
      data: {
        title: `🔥 HOT: Trending Topic ${i + 1}`,
        content: `This is a very hot and trending post number ${i + 1}. Everyone is talking about this topic right now and it's getting a lot of engagement with high upvotes and comments. The community is very active on this one!`,
        authorId: users[i % users.length].id,
        groupId: groups[i % groups.length].id,
        upvoteCount: Math.floor(Math.random() * 500) + 300,
        downvoteCount: Math.floor(Math.random() * 20) + 5,
        commentCount: Math.floor(Math.random() * 100) + 50,
        viewCount: Math.floor(Math.random() * 2000) + 1000,
        hotScore: Math.random() * 20 + 15,
        risingScore: Math.random() * 10 + 5,
        media: {
          create: [
            {
              url: `https://picsum.photos/800/600?random=${i + 100}`,
              mediaType: 'IMAGE',
              order: 0,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 200}`,
              mediaType: 'IMAGE',
              order: 1,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 300}`,
              mediaType: 'IMAGE',
              order: 2,
            },
          ],
        },
      },
    });
    hotPosts.push(post);
  }

  // NEW POSTS - Recent posts with decent engagement (10 posts)
  console.log('🆕 Creating NEW posts...');
  const newPosts: any[] = [];
  for (let i = 0; i < 10; i++) {
    const post = await prisma.post.create({
      data: {
        title: `🆕 NEW: Fresh Content ${i + 1}`,
        content: `This is a brand new post uploaded just recently. It's getting attention with good engagement from the community. Check out this fresh perspective on the topic!`,
        authorId: users[i % users.length].id,
        groupId: groups[(i + 1) % groups.length].id,
        upvoteCount: Math.floor(Math.random() * 150) + 50,
        downvoteCount: Math.floor(Math.random() * 10) + 2,
        commentCount: Math.floor(Math.random() * 40) + 10,
        viewCount: Math.floor(Math.random() * 800) + 200,
        hotScore: Math.random() * 10 + 5,
        risingScore: Math.random() * 15 + 10,
        media: {
          create: [
            {
              url: `https://picsum.photos/800/600?random=${i + 400}`,
              mediaType: 'IMAGE',
              order: 0,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 500}`,
              mediaType: 'IMAGE',
              order: 1,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 600}`,
              mediaType: 'IMAGE',
              order: 2,
            },
          ],
        },
      },
    });
    newPosts.push(post);
  }

  // TOP POSTS - Highest engagement of all time (10 posts)
  console.log('🏆 Creating TOP posts...');
  const topPosts: any[] = [];
  for (let i = 0; i < 10; i++) {
    const post = await prisma.post.create({
      data: {
        title: `🏆 TOP: All-Time Best ${i + 1}`,
        content: `This is one of the top posts of all time with massive engagement. It has received thousands of upvotes and hundreds of comments. This content is considered among the best on the platform!`,
        authorId: users[i % users.length].id,
        groupId: groups[(i + 2) % groups.length].id,
        upvoteCount: Math.floor(Math.random() * 1000) + 800,
        downvoteCount: Math.floor(Math.random() * 30) + 10,
        commentCount: Math.floor(Math.random() * 200) + 100,
        viewCount: Math.floor(Math.random() * 5000) + 3000,
        hotScore: Math.random() * 30 + 20,
        risingScore: Math.random() * 5 + 2,
        media: {
          create: [
            {
              url: `https://picsum.photos/800/600?random=${i + 700}`,
              mediaType: 'IMAGE',
              order: 0,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 800}`,
              mediaType: 'IMAGE',
              order: 1,
            },
            {
              url: `https://picsum.photos/800/600?random=${i + 900}`,
              mediaType: 'IMAGE',
              order: 2,
            },
          ],
        },
      },
    });
    topPosts.push(post);
  }

  // Add to posts array
  posts.push(...hotPosts, ...newPosts, ...topPosts);

  console.log(`✅ Created ${posts.length} posts`);

  // Create comments on posts
  console.log('💬 Creating comments...');
  const comments: any[] = [];

  // Create comments for each post
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    
    // Create 3-5 comments per post
    const numComments = Math.floor(Math.random() * 3) + 3;
    
    for (let j = 0; j < numComments; j++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      
      try {
        const comment = await prisma.comment.create({
          data: {
            content: `Great post ${i + 1}! This is comment ${j + 1} on this interesting topic. I really enjoyed reading this and learned a lot from it. Thanks for sharing!`,
            authorId: randomUser.id,
            postId: post.id,
            upvoteCount: Math.floor(Math.random() * 30) + 5,
            downvoteCount: Math.floor(Math.random() * 3),
          },
        });
        comments.push(comment);
      } catch (error) {
        // Skip if already exists
      }
    }
  }

  // Create replies to comments
  console.log('💬 Creating comment replies...');
  const replies: any[] = [];

  // Create 2-4 replies for each comment
  for (const comment of comments) {
    const numReplies = Math.floor(Math.random() * 3) + 2;
    
    for (let i = 0; i < numReplies; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      
      // Don't reply to own comment
      if (randomUser.id === comment.authorId) continue;
      
      try {
        const reply = await prisma.comment.create({
          data: {
            content: `This is a reply ${i + 1} to the comment above. I agree with your point and would like to add my perspective on this topic. What do you think about this approach?`,
            authorId: randomUser.id,
            postId: comment.postId,
            parentId: comment.id,
            upvoteCount: Math.floor(Math.random() * 15) + 2,
            downvoteCount: Math.floor(Math.random() * 2),
          },
        });
        replies.push(reply);
      } catch (error) {
        // Skip if already exists
      }
    }
  }

  // Create nested replies (replies to replies) for some comments
  console.log('💬 Creating nested replies...');
  const nestedReplies: any[] = [];

  // Create 1-2 nested replies for some replies
  for (const reply of replies.slice(0, Math.floor(replies.length / 2))) {
    const numNestedReplies = Math.floor(Math.random() * 2) + 1;
    
    for (let i = 0; i < numNestedReplies; i++) {
      const randomUser = users[Math.floor(Math.random() * users.length)];
      
      // Don't reply to own comment
      if (randomUser.id === reply.authorId) continue;
      
      try {
        const nestedReply = await prisma.comment.create({
          data: {
            content: `This is a nested reply ${i + 1} to the reply above. I see your point and have some additional thoughts to share. Let's discuss this further!`,
            authorId: randomUser.id,
            postId: reply.postId,
            parentId: reply.id,
            upvoteCount: Math.floor(Math.random() * 10) + 1,
            downvoteCount: Math.floor(Math.random() * 1),
          },
        });
        nestedReplies.push(nestedReply);
      } catch (error) {
        // Skip if already exists
      }
    }
  }

  console.log(`✅ Created ${comments.length} comments, ${replies.length} replies, ${nestedReplies.length} nested replies`);

  // Create votes
  console.log('👍 Creating votes...');
  const votes = [];

  // Votes on posts
  for (const post of posts) {
    for (let i = 0; i < 3; i++) {
      const randomUser = users[i];
      try {
        await prisma.vote.create({
          data: {
            userId: randomUser.id,
            postId: post.id,
            type: Math.random() > 0.2 ? VoteType.UPVOTE : VoteType.DOWNVOTE,
          },
        });
      } catch (error) {
        // Skip if already exists
      }
    }
  }

  // Votes on comments (including replies)
  const allComments = [...comments, ...replies, ...nestedReplies];
  for (const comment of allComments.slice(0, 20)) {
    for (let i = 0; i < 2; i++) {
      const randomUser = users[i];
      try {
        await prisma.vote.create({
          data: {
            userId: randomUser.id,
            commentId: comment.id,
            type: Math.random() > 0.3 ? VoteType.UPVOTE : VoteType.DOWNVOTE,
          },
        });
      } catch (error) {
        // Skip if already exists
      }
    }
  }

  console.log('✅ Created votes');

  // Create saved posts
  console.log('💾 Creating saved posts...');
  for (let i = 0; i < 10; i++) {
    const randomUser = users[Math.floor(Math.random() * users.length)];
    const randomPost = posts[Math.floor(Math.random() * posts.length)];
    
    try {
      await prisma.savedPost.create({ 
        data: { userId: randomUser.id, postId: randomPost.id } 
      });
    } catch (error) {
      // Skip if already exists
    }
  }

  // Create post views
  console.log('👁️  Creating post views...');
  for (const post of posts) {
    for (const user of users.slice(0, 3)) {
      await prisma.postView.create({
        data: {
          userId: user.id,
          postId: post.id,
        },
      });
    }
  }

  // Create chat rooms
  console.log('💬 Creating chat rooms...');
  const chatRoom1 = await prisma.chatRoom.create({
    data: {
      isGroup: false,
      creatorId: users[0].id,
      members: {
        create: [
          { userId: users[0].id },
          { userId: users[1].id },
        ],
      },
    },
  });

  const chatRoom2 = await prisma.chatRoom.create({
    data: {
      isGroup: false,
      creatorId: users[2].id,
      members: {
        create: [
          { userId: users[2].id },
          { userId: users[3].id },
        ],
      },
    },
  });

  // Create messages
  console.log('✉️  Creating messages...');
  await Promise.all([
    prisma.message.create({
      data: {
        content: 'Hey! How are you?',
        senderId: users[0].id,
        chatRoomId: chatRoom1.id,
      },
    }),
    prisma.message.create({
      data: {
        content: 'I am good! What about you?',
        senderId: users[1].id,
        chatRoomId: chatRoom1.id,
      },
    }),
    prisma.message.create({
      data: {
        content: 'Did you see my latest post?',
        senderId: users[2].id,
        chatRoomId: chatRoom2.id,
      },
    }),
  ]);

  // Create notifications
  console.log('🔔 Creating notifications...');
  for (let i = 0; i < 10; i++) {
    const randomPost = posts[Math.floor(Math.random() * posts.length)];
    const randomUser = users[Math.floor(Math.random() * users.length)];
    
    await prisma.notification.create({
      data: {
        type: NotificationType.NEW_POST,
        title: `New post in ${groups[i % groups.length].name}`,
        message: `${users[i % users.length].username} posted: ${randomPost.title}`,
        userId: randomUser.id,
        data: { postId: randomPost.id },
      },
    });
  }

  console.log('✅ Seed data created successfully! 🎉');
  console.log(`
📊 Summary:
- ${users.length} users created
- ${groups.length} groups created
- ${posts.length} posts created
- ${comments.length} comments created
- ${replies.length} comment replies created
- ${nestedReplies.length} nested replies created
- All users are members of all groups
- Sample votes, saved posts, chat rooms, and notifications created

🔑 Login credentials for all users:
   Email: alice@example.com / bob@example.com / charlie@example.com / diana@example.com / evan@example.com
   Password: password123
  `);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
