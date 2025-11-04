import api from './api';

export interface IComment {
  id: string;
  content: string;
  upvoteCount: number;
  downvoteCount: number;
  createdAt: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  post: {
    id: string;
    title: string;
  };
  media?: Array<{
    id: string;
    url: string;
    mediaType: string;
  }>;
  parentId?: string;
  replies?: IComment[];
  isUpvoted?: boolean;
  isDownvoted?: boolean;
}

export interface ICommentResponse {
  success: boolean;
  data: IComment[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ICreateCommentParams {
  postId: string;
  content: string;
  parentId?: string;
}

export interface ICommentVoteParams {
  commentId: string;
  type: 'upvote' | 'downvote' | 'remove';
}

// Lấy danh sách comment của một post
export async function getPostComments(
  postId: string,
  page: number = 1,
  limit: number = 20
): Promise<ICommentResponse> {
  const { data } = await api.get(`/posts/${postId}/comments`, {
    params: { page, limit }
  });
  // Backend returns {success: true, data: {comments: [...], pagination: {...}}}
  // Map to frontend expected format
  const comments = data.data?.comments || data.data || [];
  const pagination = data.data?.pagination;
  return {
    success: data.success,
    data: comments,
    pagination
  };
}

// Tạo comment mới
export async function createComment(
  params: ICreateCommentParams
): Promise<{ success: boolean; data: IComment }> {
  const { data } = await api.post('/comments', params);
  return data;
}

// Vote cho comment (upvote/downvote)
export async function voteComment(
  params: ICommentVoteParams
): Promise<{ success: boolean; message: string }> {
  const { data } = await api.post('/comments/vote', params);
  return data;
}

// Lấy comment theo ID
export async function getCommentById(
  commentId: string
): Promise<{ success: boolean; data: IComment }> {
  const { data } = await api.get(`/comments/${commentId}`);
  return data;
}

// Xóa comment
export async function deleteComment(
  commentId: string
): Promise<{ success: boolean; message: string }> {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
}

// Cập nhật comment
export async function updateComment(
  commentId: string,
  content: string
): Promise<{ success: boolean; data: IComment }> {
  const { data } = await api.put(`/comments/${commentId}`, { content });
  return data;
}
