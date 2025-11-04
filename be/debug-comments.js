const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugComments() {
  try {
    console.log('🔍 Checking comments in database...');
    
    // Get all comments with their postId
    const comments = await prisma.comment.findMany({
      select: {
        id: true,
        postId: true,
        content: true.substring(0, 50),
        author: {
          select: {
            username: true
          }
        }
      },
      take: 10
    });
    
    console.log('📝 Found comments:');
    comments.forEach(comment => {
      console.log(`- Comment ${comment.id}: postId=${comment.postId}, author=${comment.author.username}, content="${comment.content}..."`);
    });
    
    // Group by postId
    const commentsByPost = {};
    comments.forEach(comment => {
      if (!commentsByPost[comment.postId]) {
        commentsByPost[comment.postId] = [];
      }
      commentsByPost[comment.postId].push(comment);
    });
    
    console.log('\n📊 Comments grouped by postId:');
    Object.keys(commentsByPost).forEach(postId => {
      console.log(`Post ${postId}: ${commentsByPost[postId].length} comments`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugComments();
