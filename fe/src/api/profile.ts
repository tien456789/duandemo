import api from "./api";

export interface IUserProfile {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  banner?: string;
  bio?: string;
  reputation: number;
  isVerified: boolean;
  createdAt: string;
  accountAge: number;
  stats: {
    totalPosts: number;
    totalComments: number;
    followers: number;
    following: number;
    groupsJoined: number;
  };
}

export interface IProfileResponse {
  success: boolean;
  data: IUserProfile;
}

export interface IUpdateAvatarParams {
  avatarUrl: string;
}

export interface IUpdateBannerParams {
  bannerUrl: string;
}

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
  };
  media?: Array<{
    id: string;
    url: string;
    mediaType: string;
  }>;
}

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
}

export interface IPaginatedResponse<T> {
  success: boolean;
  data: {
    [key: string]: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export async function getUserProfile(
  username: string
): Promise<IProfileResponse> {
  const { data } = await api.get<IProfileResponse>(`/users/profile/${username}`);
  return data;
}

export async function getCurrentUserProfile(): Promise<IProfileResponse> {
  // Get userId from token
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not authenticated");
  
  // Decode JWT to get userId
  const decoded = JSON.parse(atob(token.split('.')[1]));
  const userId = decoded.userId;
  
  // First, we need to get username from user data
  // For now, we'll use a placeholder and the user should provide username
  // TODO: Add a /users/me endpoint to backend
  const { data } = await api.get<IProfileResponse>(`/users/profile/${userId}`);
  return data;
}

export async function updateAvatar(
  params: IUpdateAvatarParams
): Promise<{ success: boolean; data: { id: string; username: string; avatar: string } }> {
  const { data } = await api.put("/users/me/avatar", params);
  return data;
}

export async function updateBanner(
  params: IUpdateBannerParams
): Promise<{ success: boolean; data: { id: string; username: string; banner: string } }> {
  const { data } = await api.put("/users/me/banner", params);
  return data;
}

export async function updateProfile(
  params: IUpdateProfileParams
): Promise<{ success: boolean; data: any }> {
  const { data } = await api.put("/users/me/profile", params);
  return data;
}

export async function getUserPosts(
  username: string,
  sort: 'newest' | 'oldest' | 'top' = 'newest',
  page: number = 1,
  limit: number = 20
): Promise<IPaginatedResponse<IPost>> {
  const { data } = await api.get(`/users/${username}/posts`, {
    params: { sort, page, limit }
  });
  return data;
}

export async function getUserComments(
  username: string,
  page: number = 1,
  limit: number = 20
): Promise<IPaginatedResponse<IComment>> {
  const { data } = await api.get(`/users/${username}/comments`, {
    params: { page, limit }
  });
  return data;
}

export async function getPostHistory(
  page: number = 1,
  limit: number = 20
): Promise<IPaginatedResponse<IPost>> {
  const { data } = await api.get('/users/me/history', {
    params: { page, limit }
  });
  return data;
}

export async function getUpvotedPosts(
  page: number = 1,
  limit: number = 20
): Promise<IPaginatedResponse<IPost>> {
  const { data } = await api.get('/users/me/upvoted', {
    params: { page, limit }
  });
  return data;
}

export async function getSavedPosts(
  page: number = 1,
  limit: number = 20
): Promise<IPaginatedResponse<IPost>> {
  const { data } = await api.get('/users/me/saved', {
    params: { page, limit }
  });
  return data;
}

export async function uploadFile(
  file: File
): Promise<{ success: boolean; data: { fileId: string; filename: string; url: string } }> {
  const formData = new FormData();
  formData.append("file", file);
  
  const { data } = await api.post("/upload/single", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
}

