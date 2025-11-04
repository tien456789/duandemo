import {
  AwardOutlineIcon,
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  ShareNewOutlineIcon,
  UpvoteOutlineIcon,
} from "../assets/icon/Interact";
import { Link } from "react-router-dom";
import { useState, useRef, useEffect, useCallback } from "react";
import { OverflowHorizontalIcon } from "../assets/icon/HeaderIcon";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Lightbox from "react-image-lightbox";
import "swiper/css";
import "swiper/css/navigation";
import "react-image-lightbox/style.css";
import PopuLarItem from "../components/PopuLar/PopuLarItem";
import { getPosts, IPost } from "../api/post";
import { votePost, savePost } from "../api/likeandsave";
import { joinGroup, leaveGroup, isFollowingUser } from "../api/groups";
import { SkeletonPostList } from "../components/SkeletonPost";
import useAuth from "../hooks/useAuth";
export default function AllPost() {
  const { isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState<"top" | "hot" | "newest" | "oldest">(
    "top"
  );
  const [imageList, setImageList] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const menuRef = useRef(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Đóng khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !(menuRef.current as HTMLElement).contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch posts based on sort
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        setPage(1);
        setPosts([]);
        const response = await getPosts({ sort: sortBy, page: 1 });
        if (response.success) {
          setPosts(response.data.posts);
          setHasMore(response.data.hasMore || false);
        } else {
          setError("Failed to fetch posts");
        }
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError("Failed to fetch posts");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [sortBy]);

  // Load more posts
  const loadMorePosts = useCallback(async () => {
    if (!hasMore || loadingMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const response = await getPosts({ sort: sortBy, page: nextPage });

      if (response.success) {
        setPosts((prev) => [...prev, ...response.data.posts]);
        setPage(nextPage);
        setHasMore(response.data.hasMore || false);
      }
    } catch (err) {
      console.error("Error loading more posts:", err);
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, loadingMore, page, sortBy]);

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
      const response = await votePost({ postId: post.id, type });
      if (response.success && response.data) {
        setPosts((prevPosts) =>
          prevPosts.map((p) =>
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
    } catch (error) {
      console.error("Error voting on post:", error);
    }
  };

  const handleSave = async (post: IPost) => {
    try {
      const action = post.isSaved ? "unsave" : "save";
      const response = await savePost({ postId: post.id, action });
      if (response.success && response.data) {
        setPosts((prevPosts) =>
          prevPosts.map((p) =>
            p.id === post.id ? { ...p, isSaved: response.data!.isSaved } : p
          )
        );
      }
    } catch (error) {
      console.error("Error saving post:", error);
    }
  };

  const handleJoinGroup = async (post: IPost) => {
    if (!post.group || !isLoggedIn) return;

    try {
      if (post.group.isJoined) {
        const response = await leaveGroup(post.group.id);
        if (response.success) {
          setPosts((prevPosts) =>
            prevPosts.map((p) =>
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
          setPosts((prevPosts) =>
            prevPosts.map((p) =>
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

  return (
    <div className=" bg-layout flex  gap-4  ">
      <div
        ref={scrollContainerRef}
        className=" xl:w-[70%] max-h-[calc(100vh-70px)] overflow-y-auto custom-scrollbar w-full ml-[5%] rounded-lg   py-4 bg-content"
      >
        <div ref={menuRef} className="relative flex gap-2 items-center pb-2">
          <button
            onClick={() => setOpen((p) => !p)}
            className="w-[60px] h-[32px] rounded-full bg-btn-hover-icon flex gap-2 items-center justify-center text-tab text-[13px]"
          >
            {sortBy.charAt(0).toUpperCase() + sortBy.slice(1)}{" "}
            <i className="fa-solid fa-chevron-down text-[11px]" />
          </button>

          {/* Dropdown */}
          <div
            className={`absolute top-[36px] z-40 left-[] w-[94px] bg-tab-popular-menu shadow-2xl rounded-xl origin-top transition-all duration-200 ${
              open
                ? "scale-100 opacity-100 pointer-events-auto"
                : "scale-95 opacity-0 pointer-events-none"
            }`}
          >
            <p className="text-[17px] font-semibold mx-[16px] mt-[16px] mb-[8px] text-search">
              Sort by
            </p>
            {[
              { label: "Top", value: "top" },
              { label: "Hot", value: "hot" },
              { label: "New", value: "newest" },
              { label: "Old", value: "oldest" },
            ].map(({ label, value }) => (
              <button
                key={value}
                className="text-[17px] text-primary px-[14px] py-[8px] hover:bg-btn-hover-icon w-full text-left"
                onClick={() => {
                  setSortBy(value as "top" | "hot" | "newest" | "oldest");
                  setOpen(false);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading && <SkeletonPostList count={5} />}

        {error && <div className="text-center py-8 text-red-500">{error}</div>}

        {!loading && !error && posts.length === 0 && (
          <div className="text-center py-8 text-gray-500">No posts found</div>
        )}

        {!loading &&
          !error &&
          posts.map((post) => (
            <PostItem
              key={post.id}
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
            />
          ))}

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

      <PopuLarItem />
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
}: {
  post: IPost;
  onVote: (post: IPost, type: "upvote" | "downvote" | "remove") => void;
  onSave: (post: IPost) => void;
  onJoinGroup: (post: IPost) => void;
  onFollowUser: (post: IPost) => void;
  onImageClick: (imageList: string[], index: number) => void;
}) {
  // Get current user info
  const currentUsername = localStorage.getItem("username");
  const { isLoggedIn } = useAuth();
  // Convert post media to media items
  const mediaItems =
    post.media?.map((media) => ({
      type: media.mediaType.toLowerCase() as "image" | "video",
      src: media.url,
    })) || [];

  // Create image list for lightbox
  const imageList = mediaItems
    .filter((m) => m.type === "image")
    .map((m) => m.src);

  return (
    <Link
      to={`/post/${post.id}`}
      className="block hover:bg-tab-hover relative py-[23px] xl:px-[20px] border-y border-content w-full min-h-[250px]"
    >
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-1">
          <img
            src={
              post.group?.avatar ||
              post.author.avatar ||
              "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
            }
            alt="logo"
            className="w-[24px] rounded-full"
          />
          <p className="text-search text-[12px] font-semibold">
            {post.group ? `r/${post.group.name}` : `u/${post.author.username}`}
          </p>
          <p className="text-search-user text-[12px]">•</p>
          <p className="text-search-user text-[12px]">
            {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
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
                className="text-[12px] rounded-full px-3 py-1 transition-colors bg-btn-join text-white hover:bg-blue-600"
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
                className="text-white bg-btn-join text-[12px] rounded-full px-3 py-1 hover:bg-blue-600 transition-colors"
              >
                Follow
              </button>
            )}
          <button className="h-10 xl:min-w-[40px] xl:px-2 text-icon bg-btn-hover-icon rounded-full">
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
            navigation
            slidesPerView={1}
            className="rounded-xl w-full xl:max-h-[540px] max-h-[333px]"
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
        <div className="mt-2">
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-700 underline break-all"
          >
            {post.url}
          </a>
        </div>
      )}

      <div className="flex items-center gap-3 mt-4">
        <div className="text-[12px] font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
          <button
            onClick={(e) => {
              e.preventDefault();
              if (post.isUpvoted) {
                onVote(post, "remove"); // Click again to remove
              } else if (post.isDownvoted) {
                onVote(post, "upvote"); // Switch from down to up
              } else {
                onVote(post, "upvote"); // First upvote
              }
            }}
            className={`flex items-center gap-1 ${
              post.isUpvoted ? "text-orange-500" : ""
            }`}
          >
            <UpvoteOutlineIcon
              className={`hover:text-orange-500 ${
                post.isUpvoted ? "text-orange-500" : "text-content-title"
              }`}
              size={16}
            />
            {post.upvoteCount}
          </button>

          <button
            onClick={(e) => {
              e.preventDefault();
              if (post.isDownvoted) {
                onVote(post, "remove"); // Click again to remove
              } else if (post.isUpvoted) {
                onVote(post, "downvote"); // Switch from up to down
              } else {
                onVote(post, "downvote"); // First downvote
              }
            }}
            className={`${post.isDownvoted ? "text-blue-500" : ""}`}
          >
            <DownvoteOutlineIcon
              className={`hover:text-blue-500 ${
                post.isDownvoted ? "text-blue-500" : "text-content-title"
              }`}
              size={16}
            />
          </button>
        </div>

        <button className="text-[12px] font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
          <CommentOutlineIcon
            className="text-content-title hover:text-orange-500"
            size={16}
          />
          {post.commentCount}
        </button>
        <button
          onClick={(e) => {
            e.preventDefault();
            onSave(post);
          }}
          className={`text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px] ${
            post.isSaved ? "text-yellow-500" : ""
          }`}
        >
          <AwardOutlineIcon
            className={`text-content-title hover:text-orange-500 ${
              post.isSaved ? "text-yellow-500" : ""
            }`}
            size={16}
          />
        </button>
        <button className="text-[12px] font-semibold flex items-center gap-2 xl:justify-between justify-center min-w-[50px] xl:px-[10px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
          <ShareNewOutlineIcon
            className="text-content-title hover:text-orange-500"
            size={16}
          />
          <span className="xl:block hidden">Share</span>
        </button>
      </div>
    </Link>
  );
}
