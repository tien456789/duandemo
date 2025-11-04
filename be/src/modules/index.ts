/* eslint-disable prettier/prettier */
import { Router } from 'express';
import swaggerJSDoc from 'swagger-jsdoc';

// Import routes
import { authRoutes } from './auth';
import { postsRoutes } from './posts';
import { uploadRoutes } from './upload';
import usersRoutes from './users/users.route';
import { commentsRoutes } from './comments';
import { groupsRoutes } from './groups';
import { votesRoutes } from './votes';
import { notificationsRoutes } from './notifications';
import { chatRoutes } from './chat';
import { searchRoutes } from './search';

const router: Router = Router();

// Public routes
router.use('/auth', authRoutes);

// Search route (public)
router.use('/search', searchRoutes);

// Protected and public mixed routes
router.use('/users', usersRoutes);
router.use('/posts', postsRoutes);
router.use('/comments', commentsRoutes);
router.use('/groups', groupsRoutes);
router.use('/votes', votesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/chat', chatRoutes);
router.use('/upload', uploadRoutes);

// Swagger JSON endpoint
router.get('/swagger.json', (req, res) => {
  const swaggerSpec = swaggerJSDoc({
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Reddit-like Social Media API',
        version: '1.0.0',
        description: 'Complete Reddit-like social media API with posts, comments, groups, voting, chat, and notifications',
      },
      servers: [
        {
          url: `http://localhost:${process.env.PORT || 3000}/api/v1/development`,
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    apis: ['./src/modules/**/*.ts'],
  });
  
  res.setHeader('Content-Type', 'application/json');
  res.json(swaggerSpec);
});

export default router;
