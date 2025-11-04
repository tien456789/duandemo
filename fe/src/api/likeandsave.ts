import api from './api';

export interface IVoteResponse {
  success: boolean;
  message: string;
  data?: {
    upvoteCount: number;
    downvoteCount: number;
    isUpvoted: boolean;
    isDownvoted: boolean;
  };
}

export interface ISaveResponse {
  success: boolean;
  message: string;
  data?: {
    isSaved: boolean;
  };
}

export interface IVoteParams {
  postId: string;
  type: 'upvote' | 'downvote' | 'remove';
}

export interface ISaveParams {
  postId: string;
  action: 'save' | 'unsave';
}

// Vote cho post (upvote/downvote)
export async function votePost(
  params: IVoteParams
): Promise<IVoteResponse> {
  const { data } = await api.post(`/votes/posts/${params.postId}`, { type: params.type });
  return data;
}

// Save/Unsave post
export async function savePost(
  params: ISaveParams
): Promise<ISaveResponse> {
  const { data } = await api.post(`/posts/${params.postId}/save`, { action: params.action });
  return data;
}

// Vote cho comment (upvote/downvote)
export async function voteComment(
  commentId: string,
  type: 'upvote' | 'downvote' | 'remove'
): Promise<IVoteResponse> {
  const { data } = await api.post(`/votes/comments/${commentId}`, { type });
  return data;
}

// Lấy trạng thái vote/save của user cho post
export async function getPostInteractionStatus(
  postId: string
): Promise<{
  success: boolean;
  data: {
    isUpvoted: boolean;
    isDownvoted: boolean;
    isSaved: boolean;
  };
}> {
  const { data } = await api.get(`/posts/${postId}/interaction-status`);
  return data;
}

// Lấy trạng thái vote của user cho comment
export async function getCommentVoteStatus(
  commentId: string
): Promise<{
  success: boolean;
  data: {
    isUpvoted: boolean;
    isDownvoted: boolean;
  };
}> {
  const { data } = await api.get(`/comments/${commentId}/vote-status`);
  return data;
}
