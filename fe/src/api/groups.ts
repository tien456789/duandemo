import api from './api';

// Group API functions
export interface IGroup {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  banner?: string;
  isPublic: boolean;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    username: string;
    avatar?: string;
  };
  _count: {
    members: number;
    posts: number;
  };
  isMember?: boolean;
  memberRole?: string;
}

export interface IGroupResponse {
  success: boolean;
  data: IGroup;
}

export interface IGroupsResponse {
  success: boolean;
  data: {
    groups: IGroup[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

// Join group
export async function joinGroup(groupId: string): Promise<{ success: boolean; data: any }> {
  const { data } = await api.post(`/groups/${groupId}/join`);
  return data;
}

// Leave group
export async function leaveGroup(groupId: string): Promise<{ success: boolean; data: { message: string } }> {
  const { data } = await api.post(`/groups/${groupId}/leave`);
  return data;
}

// Get group by ID
export async function getGroupById(groupId: string): Promise<IGroupResponse> {
  const { data } = await api.get(`/groups/${groupId}`);
  return data;
}

// Follow user
export async function followUser(username: string): Promise<{ success: boolean; data: any }> {
  const { data } = await api.post(`/users/${username}/follow`);
  return data;
}

// Unfollow user
export async function unfollowUser(username: string): Promise<{ success: boolean; data: { message: string } }> {
  const { data } = await api.post(`/users/${username}/unfollow`);
  return data;
}

// Check if following user
export async function isFollowingUser(username: string): Promise<{ success: boolean; data: { isFollowing: boolean } }> {
  const { data } = await api.get(`/users/${username}/is-following`);
  return data;
}
