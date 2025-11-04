/* eslint-disable prettier/prettier */
import { Router } from 'express';
import searchController from './search.controller';

const router = Router();

// Unified search - tìm tất cả
router.get('/', searchController.unifiedSearch);

// Search riêng từng loại
router.get('/posts', searchController.searchPosts);
router.get('/groups', searchController.searchGroups);
router.get('/users', searchController.searchUsers);

export default router;

