// src/pages/Home.tsx
import {
  AwardOutlineIcon,
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  ShareNewOutlineIcon,
  UpvoteOutlineIcon,
} from "../assets/icon/Interact";
import { Link } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import { OverflowHorizontalIcon } from "../assets/icon/HeaderIcon";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Lightbox from "react-image-lightbox";
import "swiper/css";
import "swiper/css/navigation";
import "react-image-lightbox/style.css";
import { getRecommendedPosts, IPost } from "../api/post";
import { votePost, savePost } from "../api/likeandsave";
import { joinGroup, leaveGroup, isFollowingUser } from "../api/groups";
import { SkeletonPostList } from "../components/SkeletonPost";
import useAuth from "../hooks/useAuth";

export default function Home() {
  const { isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageList, setImageList] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setPage(1);
        setPosts([]);
        // Use recommended posts API for new users
        const response = await getRecommendedPosts({ limit: 20, page: 1 });
        if (response.success) {
          setPosts(response.data.posts);
          setHasMore(response.data.hasMore || false);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to fetch posts");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Load more posts
  const loadMorePosts = useCallback(async () => {
    if (!hasMore || loadingMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const response = await getRecommendedPosts({ limit: 20, page: nextPage });

      if (response.success) {
        setPosts((prev) => [...prev, ...response.data.posts]);
        setPage(nextPage);
        setHasMore(response.data.hasMore || false);
      }
    } catch (err: any) {
      console.error("Error loading more posts:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, page]);

  // Setup scroll listener for infinite scroll
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!scrollContainerRef.current) return;

      const scrollContainer = scrollContainerRef.current;
      const handleScroll = () => {
        const scrollTop = scrollContainer.scrollTop;
        const scrollHeight = scrollContainer.scrollHeight;
        const clientHeight = scrollContainer.clientHeight;
        const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

        if (scrollPercentage >= 0.9 && !loadingMore) {
          loadMorePosts();
        }
      };

      // Throttle scroll event
      let timeoutId: NodeJS.Timeout;
      const throttledHandleScroll = () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(handleScroll, 100);
      };

      scrollContainer.addEventListener("scroll", throttledHandleScroll);

      return () => {
        scrollContainer.removeEventListener("scroll", throttledHandleScroll);
        clearTimeout(timeoutId);
      };
    }, 100);

    return () => clearTimeout(timer);
  }, [hasMore, loadingMore, page, loadMorePosts]);

  const handleVote = async (
    post: IPost,
    type: "upvote" | "downvote" | "remove"
  ) => {
    try {
      const response = await votePost({
        postId: post.id,
        type,
      });

      if (response.success && response.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? {
                  ...p,
                  upvoteCount: response.data!.upvoteCount,
                  downvoteCount: response.data!.downvoteCount,
                  isUpvoted: response.data!.isUpvoted,
                  isDownvoted: response.data!.isDownvoted,
                }
              : p
          )
        );
      }
    } catch (err: any) {
      console.error("Failed to vote:", err);
    }
  };

  const handleSave = async (post: IPost) => {
    try {
      const action = post.isSaved ? "unsave" : "save";
      const response = await savePost({
        postId: post.id,
        action,
      });

      if (response.success && response.data) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === post.id
              ? {
                  ...p,
                  isSaved: response.data!.isSaved,
                }
              : p
          )
        );
      }
    } catch (err: any) {
      console.error("Failed to save:", err);
    }
  };

  const handleJoinGroup = async (post: IPost) => {
    if (!post.group || !isLoggedIn) return;

    try {
      if (post.group.isJoined) {
        const response = await leaveGroup(post.group.id);
        if (response.success) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === post.id
                ? {
                    ...p,
                    group: { ...p.group!, isJoined: false },
                  }
                : p
            )
          );
        }
      } else {
        const response = await joinGroup(post.group.id);
        if (response.success) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === post.id
                ? {
                    ...p,
                    group: { ...p.group!, isJoined: true },
                  }
                : p
            )
          );
        }
      }
    } catch (error) {
      console.error("Error joining/leaving group:", error);
    }
  };

  const handleFollowUser = async (post: IPost) => {
    if (!post.author || !isLoggedIn) return;

    try {
      // Check current follow status
      const followStatusResponse = await isFollowingUser(post.author.username);
      if (followStatusResponse.success) {
        const isCurrentlyFollowing = followStatusResponse.data.isFollowing;

        if (isCurrentlyFollowing) {
          // Already following, so unfollow
          console.log(
            "Already following, unfollowing user:",
            post.author.username
          );
          // TODO: Call unfollow API
        } else {
          // Not following, so follow
          console.log("Following user:", post.author.username);
          // TODO: Call follow API
        }
      }
    } catch (error) {
      console.error("Error checking follow status:", error);
    }
  };

  if (loading) {
    return (
      <div className="h-full bg-main flex flex-col items-center">
        <img
          src="https://dka575ofm4ao0.cloudfront.net/pages-transactional_logos/retina/8612/Reddit_Lockup_3x-19c80010-89b1-4474-b437-a33e29130a9f.png"
          alt="logo"
          className="w-[200px] my-5 xl:block hidden"
        />
        <div className="xl:w-[70%] w-full border border-content rounded-lg flex flex-col items-center py-4 bg-content">
          <SkeletonPostList count={5} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full bg-main flex flex-col items-center justify-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="h-full bg-main flex flex-col items-center justify-center">
        <p className="text-secondary">No posts found</p>
      </div>
    );
  }

  return (
    <div className="h-full bg-main flex flex-col items-center">
      <img
        src="https://dka575ofm4ao0.cloudfront.net/pages-transactional_logos/retina/8612/Reddit_Lockup_3x-19c80010-89b1-4474-b437-a33e29130a9f.png"
        alt="logo"
        className="w-[200px] my-5 xl:block hidden"
      />
      <div
        ref={scrollContainerRef}
        className="xl:w-[70%] w-full border border-content rounded-lg flex flex-col bg-content max-h-[calc(100vh-70px)] overflow-y-auto custom-scrollbar"
      >
        <div className="w-full px-0">
          {posts.map((post, index) => (
            <div key={post.id} className={index > 0 ? "mt-2" : ""}>
              <PostItem
                post={post}
                onVote={handleVote}
                onSave={handleSave}
                onJoinGroup={handleJoinGroup}
                onFollowUser={handleFollowUser}
                onImageClick={(images, index) => {
                  setImageList(images);
                  setCurrentIndex(index);
                  setIsOpen(true);
                }}
                isLast={index === posts.length - 1}
              />
            </div>
          ))}
        </div>

        {/* Loading more indicator */}
        {loadingMore && (
          <div className="w-full flex justify-center py-4">
            <div className="flex items-center gap-2 text-blue-500">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              <span>Loading more posts...</span>
            </div>
          </div>
        )}
      </div>

      {isOpen && (
        <Lightbox
          mainSrc={imageList[currentIndex]}
          nextSrc={imageList[(currentIndex + 1) % imageList.length]}
          prevSrc={
            imageList[(currentIndex + imageList.length - 1) % imageList.length]
          }
          onCloseRequest={() => setIsOpen(false)}
          onMovePrevRequest={() =>
            setCurrentIndex(
              (currentIndex + imageList.length - 1) % imageList.length
            )
          }
          onMoveNextRequest={() =>
            setCurrentIndex((currentIndex + 1) % imageList.length)
          }
        />
      )}
    </div>
  );
}

function PostItem({
  post,
  onVote,
  onSave,
  onJoinGroup,
  onFollowUser,
  onImageClick,
  isLast,
}: {
  post: IPost;
  onVote: (post: IPost, type: "upvote" | "downvote" | "remove") => void;
  onSave: (post: IPost) => void;
  onJoinGroup: (post: IPost) => void;
  onFollowUser: (post: IPost) => void;
  onImageClick: (imageList: string[], index: number) => void;
  isLast?: boolean;
}) {
  // Get current user info
  const currentUsername = localStorage.getItem("username");
  const { isLoggedIn } = useAuth();
  // Convert post media to MediaItem format
  const mediaItems =
    post.media?.map((media) => ({
      type: media.mediaType.toLowerCase() as "image" | "video",
      src: media.url,
    })) || [];

  // Filter images for lightbox
  const imageList = mediaItems
    .filter((m) => m.type === "image")
    .map((m) => m.src);

  return (
    <Link
      to={`/post/${post.id}`}
      className={`hover:bg-tab-hover relative block py-[23px] px-[20px] w-full min-h-[250px] transition-colors duration-200 ${
        isLast ? "border-t border-content" : "border-y border-content"
      }`}
    >
      <div className="w-full flex items-start sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <img
            src={
              post.author.avatar ||
              "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
            }
            alt="user avatar"
            className="w-[24px] h-[24px] rounded-full flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            {post.group ? (
              <p className="text-search text-[12px] font-semibold truncate">
                r/{post.group.name}
              </p>
            ) : (
              <p className="text-search text-[12px] font-semibold truncate">
                u/{post.author.username}
              </p>
            )}
            <div className="flex items-center gap-1">
              <p className="text-search-user text-[12px]">
                {new Date(post.createdAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {post.group &&
            currentUsername !== post.author.username &&
            isLoggedIn &&
            !post.group.isJoined && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onJoinGroup(post);
                }}
                className="text-[12px] rounded-full px-3 py-1 transition-colors whitespace-nowrap bg-btn-join text-white hover:bg-blue-600"
              >
                Join
              </button>
            )}
          {!post.group &&
            currentUsername !== post.author.username &&
            isLoggedIn && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onFollowUser(post);
                }}
                className="text-white bg-btn-join text-[12px] rounded-full px-3 py-1 hover:bg-blue-600 transition-colors whitespace-nowrap"
              >
                Follow
              </button>
            )}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // Handle overflow menu functionality here
            }}
            className="h-8 w-8 sm:h-10 sm:w-10 sm:min-w-[40px] sm:px-2 text-icon bg-btn-hover-icon rounded-full hover:bg-tab-hover transition-colors flex items-center justify-center"
          >
            <OverflowHorizontalIcon />
          </button>
        </div>
      </div>

      <p className="text-[20px] font-bold text-content-title line-clamp-2">
        {post.title}
      </p>

      {/* Swiper gallery */}
      {mediaItems.length > 0 && (
        <div className="w-full mt-3">
          <Swiper
            modules={[Navigation]}
            navigation={{
              prevEl: ".swiper-button-prev",
              nextEl: ".swiper-button-next",
            }}
            slidesPerView={1}
            spaceBetween={0}
            loop={false}
            className="rounded-xl w-full xl:max-h-[540px] max-h-[333px]"
            style={{ width: "100%", height: "auto" }}
          >
            {mediaItems.map((item, i) => (
              <SwiperSlide key={i}>
                {item.type === "image" ? (
                  <img
                    src={item.src}
                    onClick={() => {
                      const imageIndex = imageList.indexOf(item.src);
                      onImageClick(imageList, imageIndex);
                    }}
                    className="w-full max-h-[540px] object-contain rounded-xl cursor-pointer bg-black"
                  />
                ) : (
                  <video
                    controls
                    className="w-full max-h-[540px] object-contain rounded-xl bg-black"
                    src={item.src}
                  />
                )}
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}

      {post.content && (
        <div
          className="line-clamp-6 text-search mt-2 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      )}

      {post.url && (
        <div className="mt-2 p-3 bg-tab-hover rounded-lg border border-border-content">
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0 w-5 h-5 mt-0.5">
              <svg
                className="w-full h-full text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open(post.url, "_blank", "noopener,noreferrer");
                }}
                className="text-blue-500 hover:text-blue-700 text-sm font-medium leading-tight hover:underline block truncate text-left"
                title={post.url}
              >
                {(() => {
                  try {
                    return new URL(post.url).hostname;
                  } catch {
                    return post.url;
                  }
                })()}
              </button>
              <p className="text-search-user text-xs mt-1 line-clamp-2">
                {post.url.length > 60
                  ? post.url.substring(0, 60) + "..."
                  : post.url}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-4">
        {/* Vote buttons container */}
        <div className="flex items-center bg-btn-interact rounded-full h-[32px] min-w-[80px] justify-center px-[8px]">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (post.isUpvoted) {
                onVote(post, "remove");
              } else if (post.isDownvoted) {
                onVote(post, "upvote");
              } else {
                onVote(post, "upvote");
              }
            }}
            className={`flex items-center gap-1 px-1 py-1 rounded transition-colors ${
              post.isUpvoted ? "text-orange-500" : "hover:text-orange-500"
            }`}
          >
            <UpvoteOutlineIcon
              className={`${
                post.isUpvoted ? "text-orange-500" : "text-content-title"
              }`}
              size={16}
            />
            <span className="text-[12px] font-semibold">
              {post.upvoteCount}
            </span>
          </button>

          <div className="w-[1px] h-[16px] bg-border-content mx-1"></div>

          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (post.isDownvoted) {
                onVote(post, "remove");
              } else if (post.isUpvoted) {
                onVote(post, "downvote");
              } else {
                onVote(post, "downvote");
              }
            }}
            className={`p-1 rounded transition-colors ${
              post.isDownvoted ? "text-blue-500" : "hover:text-blue-500"
            }`}
          >
            <DownvoteOutlineIcon
              className={`${
                post.isDownvoted ? "text-blue-500" : "text-content-title"
              }`}
              size={16}
            />
          </button>
        </div>

        {/* Comment button */}
        <button className="text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[8px] rounded-full bg-btn-interact text-content-title h-[32px] hover:bg-tab-hover transition-colors">
          <CommentOutlineIcon
            className="text-content-title hover:text-orange-500 transition-colors"
            size={16}
          />
          <span>{post.commentCount}</span>
        </button>

        {/* Save button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onSave(post);
          }}
          className={`text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[8px] rounded-full bg-btn-interact text-content-title h-[32px] hover:bg-tab-hover transition-colors ${
            post.isSaved ? "text-yellow-500" : ""
          }`}
        >
          <AwardOutlineIcon
            className={`transition-colors ${
              post.isSaved
                ? "text-yellow-500"
                : "text-content-title hover:text-orange-500"
            }`}
            size={16}
          />
        </button>

        {/* Share button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Handle share functionality here
          }}
          className="text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[8px] rounded-full bg-btn-interact text-content-title h-[32px] hover:bg-tab-hover transition-colors"
        >
          <ShareNewOutlineIcon
            className="text-content-title hover:text-orange-500 transition-colors"
            size={16}
          />
          <span className="hidden sm:inline">Share</span>
        </button>
      </div>
    </Link>
  );
}
