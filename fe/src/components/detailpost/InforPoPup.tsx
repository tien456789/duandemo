import { CakeOutlineIcon, WorldOutlineIcon } from "../../assets/icon/Post";
import { useState, useEffect } from "react";
import { IPost } from "../../api/post";
import {
  joinGroup,
  leaveGroup,
  followUser,
  unfollowUser,
  isFollowingUser,
} from "../../api/groups";
import useAuth from "../../hooks/useAuth";

interface InforPoPupProps {
  post?: IPost;
}

function InforPoPup({ post }: InforPoPupProps) {
  const [isJoining, setIsJoining] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const { isLoggedIn } = useAuth();

  // Get current user info
  const currentUsername = localStorage.getItem("username");

  // Check follow status when component mounts
  useEffect(() => {
    const checkFollowStatus = async () => {
      if (
        post?.author &&
        isLoggedIn &&
        currentUsername !== post.author.username
      ) {
        try {
          const response = await isFollowingUser(post.author.username);
          if (response.success) {
            setIsFollowing(response.data.isFollowing);
          }
        } catch (err) {
          console.error("Failed to check follow status:", err);
        }
      }
    };

    checkFollowStatus();
  }, [post?.author, isLoggedIn, currentUsername]);

  const handleJoinGroup = async () => {
    if (!post?.group || isJoining || !isLoggedIn) return;

    try {
      setIsJoining(true);
      if (post.group.isJoined) {
        const response = await leaveGroup(post.group.id);
        if (response.success) {
          // Update the post state if needed
          console.log("Left group successfully");
        }
      } else {
        const response = await joinGroup(post.group.id);
        if (response.success) {
          // Update the post state if needed
          console.log("Joined group successfully");
        }
      }
    } catch (err) {
      console.error("Failed to join/leave group:", err);
    } finally {
      setIsJoining(false);
    }
  };

  const handleFollowUser = async () => {
    if (!post?.author || isJoining || !isLoggedIn) return;

    try {
      setIsJoining(true);
      if (isFollowing) {
        const response = await unfollowUser(post.author.username);
        if (response.success) {
          setIsFollowing(false);
          console.log("Unfollowed user successfully");
        }
      } else {
        const response = await followUser(post.author.username);
        if (response.success) {
          setIsFollowing(true);
          console.log("Followed user successfully");
        }
      }
    } catch (err) {
      console.error("Failed to follow/unfollow user:", err);
    } finally {
      setIsJoining(false);
    }
  };

  if (!post) {
    return (
      <div className="w-[300px] min-h-[250px] bg-detail-post-popup rounded-xl max-h-[calc(100vh-70px)] hidden xl:block">
        <div className="block pt-[23px] pb-[15px] px-[10px] border-y border-content w-full min-h-[50px]">
          <p className="text-secondary">No post information available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[300px] min-h-[250px] bg-detail-post-popup rounded-xl max-h-[calc(100vh-70px)] hidden xl:block">
      <div className="block pt-[23px] pb-[15px] px-[10px] border-y border-content w-full min-h-[50px]">
        <div className="flex justify-between w-full">
          {post.group ? (
            <>
              <p className="text-[20px] font-bold text-primary">
                r/{post.group.name}
              </p>
              {currentUsername !== post.author.username &&
                isLoggedIn &&
                !post.group.isJoined && (
                  <button
                    onClick={handleJoinGroup}
                    disabled={isJoining}
                    className="min-w-[70px] h-[32px] rounded-3xl text-[13px] bg-btn-detail-post-popup text-white"
                  >
                    {isJoining ? "Joining..." : "Join"}
                  </button>
                )}
            </>
          ) : (
            <>
              <p className="text-[20px] font-bold text-primary">
                u/{post.author.username}
              </p>
              {currentUsername !== post.author.username && isLoggedIn && (
                <button
                  onClick={handleFollowUser}
                  disabled={isJoining}
                  className={`min-w-[70px] h-[32px] rounded-3xl text-[13px] ${
                    isFollowing
                      ? "bg-gray-500 text-gray-300"
                      : "bg-btn-detail-post-popup text-white"
                  }`}
                >
                  {isJoining
                    ? "Following..."
                    : isFollowing
                    ? "Following"
                    : "Follow"}
                </button>
              )}
            </>
          )}
        </div>

        <div className="space-y-2">
          {post.group ? (
            <>
              <p className="font-bold text-[15px] text-detail-post-title h-[20px] line-clamp-1 ">
                {post.group.description || "Community"}
              </p>
              <div className="space-y-2 mt-2">
                <div className="flex gap-2 items-center">
                  <CakeOutlineIcon size={16} />
                  <p className="text-[12px] text-detail-post">
                    Created {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <WorldOutlineIcon size={16} />
                  <p className="text-[12px] text-detail-post">Public</p>
                </div>
              </div>
              <div className="flex items-center mt-4">
                <div className="w-[100px]">
                  <p className="text-[18px] font-bold text-primary">
                    {post.group.memberCount || 0}
                  </p>
                  <p className="text-[12px] text-detail-post">Members</p>
                </div>
                <div className="">
                  <p className="text-[18px] font-bold text-primary">
                    {post.upvoteCount}
                  </p>
                  <p className="text-[12px] text-detail-post">Upvotes</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="font-bold text-[15px] text-detail-post-title h-[20px] line-clamp-1">
                User Profile
              </p>
              <div className="space-y-2 mt-2">
                <div className="flex gap-2 items-center">
                  <CakeOutlineIcon size={16} />
                  <p className="text-[12px] text-detail-post">
                    Joined {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <WorldOutlineIcon size={16} />
                  <p className="text-[12px] text-detail-post">Active User</p>
                </div>
              </div>
              <div className="flex items-center mt-4">
                <div className="w-[100px]">
                  <p className="text-[18px] font-bold text-primary">
                    {post.upvoteCount}
                  </p>
                  <p className="text-[12px] text-detail-post">Karma</p>
                </div>
                <div className="">
                  <p className="text-[18px] font-bold text-primary">
                    {post.commentCount}
                  </p>
                  <p className="text-[12px] text-detail-post">Comments</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default InforPoPup;
