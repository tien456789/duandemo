import api from './api';

export interface IPost {
  id: string;
  title: string;
  content?: string;
  url?: string;
  viewCount: number;
  commentCount: number;
  upvoteCount: number;
  downvoteCount: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  group?: {
    id: string;
    name: string;
    avatar?: string;
    description?: string;
    memberCount?: number;
    isJoined?: boolean;
  };
  media?: Array<{
    id: string;
    url: string;
    mediaType: string;
  }>;
  isUpvoted?: boolean;
  isDownvoted?: boolean;
  isSaved?: boolean;
}

export interface IPostResponse {
  success: boolean;
  data: IPost;
}

export interface IPostsResponse {
  success: boolean;
  data: {
    posts: IPost[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    hasMore?: boolean;
  };
}

export interface ICreatePostParams {
  title: string;
  content?: string;
  url?: string;
  groupId?: string;
  mediaIds?: string[];
}

export interface IUpdatePostParams {
  title?: string;
  content?: string;
  url?: string;
  mediaIds?: string[];
}

export interface IPostFilters {
  sort?: 'newest' | 'oldest' | 'top' | 'hot' | 'rising';
  groupId?: string;
  userId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Helper function to map backend response to frontend format
function mapPostsResponse(data: any): IPostsResponse {
  return {
    success: data.success,
    data: {
      posts: data.data.posts.map((post: any) => ({
        id: post.id,
        title: post.title,
        content: post.content,
        url: post.url,
        viewCount: post.viewCount || 0,
        commentCount: post._count?.comments || 0,
        upvoteCount: post.upvoteCount || 0,
        downvoteCount: post.downvoteCount || 0,
        createdAt: post.createdAt,
        author: {
          id: post.author.id,
          username: post.author.username,
          avatar: post.author.avatar,
        },
        group: post.group ? {
          id: post.group.id,
          name: post.group.name,
          avatar: post.group.avatar,
          isJoined: post.group.isJoined,
        } : undefined,
        media: post.media?.map((m: any) => ({
          id: m.id,
          url: m.url,
          mediaType: m.mediaType,
        })),
        isUpvoted: post.isUpvoted || false,
        isDownvoted: post.isDownvoted || false,
        isSaved: post.isSaved || false,
      })),
      pagination: data.data.pagination,
      hasMore: data.data.pagination ? 
        data.data.pagination.page < data.data.pagination.totalPages : 
        false,
    },
  };
}

// Lấy danh sách posts
export async function getPosts(
  filters: IPostFilters = {}
): Promise<IPostsResponse> {
  const { data } = await api.get('/posts/feed', {
    params: filters
  });
  return mapPostsResponse(data);
}

// Lấy post theo ID
export async function getPostById(
  postId: string
): Promise<IPostResponse> {
  const { data } = await api.get(`/posts/${postId}`);
  
  // Map response to match frontend format
  const mappedData = {
    success: data.success,
    data: {
      id: data.data.id,
      title: data.data.title,
      content: data.data.content,
      url: data.data.url,
      viewCount: data.data.viewCount || 0,
      commentCount: data.data._count?.comments || 0,
      upvoteCount: data.data.upvoteCount || 0,
      downvoteCount: data.data.downvoteCount || 0,
      createdAt: data.data.createdAt,
      author: {
        id: data.data.author.id,
        username: data.data.author.username,
        avatar: data.data.author.avatar,
      },
      group: data.data.group ? {
        id: data.data.group.id,
        name: data.data.group.name,
        avatar: data.data.group.avatar,
        description: data.data.group.description,
        memberCount: data.data.group._count?.members,
        isJoined: data.data.group.isJoined,
      } : undefined,
      media: data.data.media?.map((m: any) => ({
        id: m.id,
        url: m.url,
        mediaType: m.mediaType,
      })),
      isUpvoted: data.data.isUpvoted || false,
      isDownvoted: data.data.isDownvoted || false,
      isSaved: data.data.isSaved || false,
    }
  };
  
  return mappedData;
}

// Tạo post mới
export async function createPost(
  params: ICreatePostParams
): Promise<IPostResponse> {
  const { data } = await api.post('/posts', params);
  return data;
}

// Cập nhật post
export async function updatePost(
  postId: string,
  params: IUpdatePostParams
): Promise<IPostResponse> {
  const { data } = await api.put(`/posts/${postId}`, params);
  return data;
}

// Xóa post
export async function deletePost(
  postId: string
): Promise<{ success: boolean; message: string }> {
  const { data } = await api.delete(`/posts/${postId}`);
  return data;
}

// Lấy recommended posts cho người dùng mới
export async function getRecommendedPosts(
  filters: { page?: number, limit?: number } = {}
): Promise<IPostsResponse> {
  const { data } = await api.get('/posts/recommended', {
    params: filters
  });
  return mapPostsResponse(data);
}

// Lấy posts trending/hot
export async function getTrendingPosts(
  filters: { page?: number, limit?: number } = {}
): Promise<IPostsResponse> {
  const { data } = await api.get('/posts/feed', {
    params: { ...filters, sort: 'hot' }
  });
  return mapPostsResponse(data);
}

// Lấy posts mới nhất
export async function getLatestPosts(
  page: number = 1,
  limit: number = 20
): Promise<IPostsResponse> {
  const { data } = await api.get('/posts/latest', {
    params: { page, limit }
  });
  return data;
}

// Lấy posts của user
export async function getUserPosts(
  userId: string,
  page: number = 1,
  limit: number = 20
): Promise<IPostsResponse> {
  const { data } = await api.get(`/users/${userId}/posts`, {
    params: { page, limit }
  });
  return data;
}

// Lấy posts của group
export async function getGroupPosts(
  groupId: string,
  page: number = 1,
  limit: number = 20
): Promise<IPostsResponse> {
  const { data } = await api.get(`/groups/${groupId}/posts`, {
    params: { page, limit }
  });
  return data;
}

// Tìm kiếm posts
export async function searchPosts(
  query: string,
  page: number = 1,
  limit: number = 20
): Promise<IPostsResponse> {
  const { data } = await api.get('/posts/search', {
    params: { q: query, page, limit }
  });
  return data;
}

// Tăng view count cho post
export async function incrementPostView(
  postId: string
): Promise<{ success: boolean }> {
  const { data } = await api.post(`/posts/${postId}/view`);
  return data;
}
