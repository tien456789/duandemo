// src/pages/DetaillPost.tsx
import {
  AwardOutlineIcon,
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  ShareNewOutlineIcon,
  UpvoteOutlineIcon,
} from "../assets/icon/Interact";
import { Link, useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { OverflowHorizontalIcon } from "../assets/icon/HeaderIcon";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import Lightbox from "react-image-lightbox";
import "swiper/css";
import "swiper/css/navigation";
import "react-image-lightbox/style.css";
import InforPoPup from "../components/detailpost/InforPoPup";
import Comment from "../components/comment/Comment";
import { getPostById, incrementPostView, IPost } from "../api/post";
import { votePost, savePost } from "../api/likeandsave";
import { createComment } from "../api/comment";
import useAuth from "../hooks/useAuth";
import {
  SkeletonPostItem,
  SkeletonCommentList,
} from "../components/SkeletonPost";
export default function DetaillPost() {
  const { isLoggedIn } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [openCmment, setOpenCmment] = useState(false);
  const [post, setPost] = useState<IPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isVoting, setIsVoting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentRefreshKey, setCommentRefreshKey] = useState(0);
  const [newComment, setNewComment] = useState<any>(null);
  const [triggerLoadMore, setTriggerLoadMore] = useState(0);
  const [isLoadingMoreComments, setIsLoadingMoreComments] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const response = await getPostById(id);
        if (response.success) {
          setPost(response.data);
          // Tăng view count
          await incrementPostView(id);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to fetch post");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  // Setup scroll listener for infinite scroll - run after DOM is ready
  useEffect(() => {
    // Wait for next tick to ensure DOM is rendered
    const timer = setTimeout(() => {
      console.log("🚀 Setting up scroll listener...");
      console.log("🔍 scrollContainerRef.current:", scrollContainerRef.current);

      if (!scrollContainerRef.current) {
        console.log("❌ scrollContainerRef.current is null!");
        return;
      }

      const scrollContainer = scrollContainerRef.current;

      console.log("✅ Scroll container found:", scrollContainer);

      const handleScroll = () => {
        const scrollTop = scrollContainer.scrollTop;
        const scrollHeight = scrollContainer.scrollHeight;
        const clientHeight = scrollContainer.clientHeight;

        const scrollPercentage = (scrollTop + clientHeight) / scrollHeight;

        console.log("📜 Scroll event:", {
          scrollTop,
          scrollHeight,
          clientHeight,
          scrollPercentage,
        });

        if (scrollPercentage >= 0.9 && !isLoadingMoreComments) {
          console.log("🔄 Triggering load more...");
          setIsLoadingMoreComments(true);
          setTriggerLoadMore((prev) => prev + 1);
        }
      };

      // Throttle scroll event
      let timeoutId: NodeJS.Timeout;
      const throttledHandleScroll = () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(handleScroll, 100);
      };

      scrollContainer.addEventListener("scroll", throttledHandleScroll);
      console.log("🎯 Scroll listener added successfully!");
    }, 100);

    return () => clearTimeout(timer);
  }, [post, loading, isLoadingMoreComments]); // Re-run when post is loaded and loading is false

  const handleVote = async (type: "upvote" | "downvote" | "remove") => {
    if (!post || isVoting) return;

    try {
      setIsVoting(true);
      const response = await votePost({
        postId: post.id,
        type,
      });

      if (response.success && response.data) {
        setPost((prev) =>
          prev
            ? {
                ...prev,
                upvoteCount: response.data!.upvoteCount,
                downvoteCount: response.data!.downvoteCount,
                isUpvoted: response.data!.isUpvoted,
                isDownvoted: response.data!.isDownvoted,
              }
            : null
        );
      }
    } catch (err: any) {
      console.error("Failed to vote:", err);
    } finally {
      setIsVoting(false);
    }
  };

  const handleSave = async () => {
    if (!post || isSaving) return;

    try {
      setIsSaving(true);
      const action = post.isSaved ? "unsave" : "save";
      const response = await savePost({
        postId: post.id,
        action,
      });

      if (response.success && response.data) {
        setPost((prev) =>
          prev
            ? {
                ...prev,
                isSaved: response.data!.isSaved,
              }
            : null
        );
      }
    } catch (err: any) {
      console.error("Failed to save:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!commentText.trim() || !post || isSubmittingComment) return;

    try {
      setIsSubmittingComment(true);
      const response = await createComment({
        postId: post.id,
        content: commentText,
      });

      if (response.success) {
        setCommentText("");
        setOpenCmment(false);
        // Trigger refresh of comments list
        console.log("🔄 Triggering comment refresh...");
        setNewComment(response.data); // Add new comment to state
        setCommentRefreshKey((prev) => {
          const newKey = prev + 1;
          console.log("🔄 New refresh key:", newKey);
          return newKey;
        });
        console.log("Comment created successfully:", response.data);
      }
    } catch (err: any) {
      console.error("Failed to create comment:", err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-detail-post flex gap-4">
        <div className="xl:w-[70%] max-h-[calc(100vh-70px)] overflow-y-auto custom-scrollbar w-full ml-[5%] rounded-lg py-4">
          <SkeletonPostItem />
          <div className="mt-6">
            <SkeletonCommentList count={3} />
          </div>
        </div>
        <div className="w-[25%] xl:block hidden">
          <div className="w-full h-64 bg-gray-300 dark:bg-gray-700 rounded-xl animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="bg-detail-post flex gap-4 items-center justify-center h-full">
        <p className="text-red-500">{error || "Post not found"}</p>
      </div>
    );
  }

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
    <div className=" bg-detail-post flex  gap-4  ">
      <div
        ref={scrollContainerRef}
        className=" xl:w-[70%] max-h-[calc(100vh-70px)] min-h-[calc(100vh-70px)] overflow-y-auto custom-scrollbar w-full ml-[5%] rounded-lg   py-4 "
      >
        <div className="block relative py-[23px] xl:px-[20px] w-full min-h-[250px]">
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-1">
              <img
                src={
                  post.author.avatar ||
                  "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                }
                alt="logo"
                className="w-[24px] rounded-full"
              />
              <div>
                <div className="flex items-center gap-1">
                  {post.group ? (
                    <Link to={`/group/${post.group.id}`}>
                      <p className="text-search text-[12px] font-bold hover:underline">
                        r/{post.group.name}
                      </p>
                    </Link>
                  ) : (
                    <Link to={`/user/${post.author.username}`}>
                      <p className="text-search text-[12px] font-bold hover:underline">
                        u/{post.author.username}
                      </p>
                    </Link>
                  )}
                  <p className="text-search-user text-[12px]">•</p>
                  <p className="text-search-user text-[12px]">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <p className="text-detail-post-title text-[12px]">
                  Posted by u/{post.author.username}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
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
                className=" rounded-xl w-full xl:max-h-[540px] max-h-[333px]"
              >
                {mediaItems.map((item, i) => (
                  <SwiperSlide key={i}>
                    {item.type === "image" ? (
                      <img
                        src={item.src}
                        onClick={() => {
                          const imageIndex = imageList.indexOf(item.src);
                          setCurrentIndex(imageIndex);
                          setIsOpen(true);
                        }}
                        className="w-full max-h-[540px] min-h-[540px] object-contain rounded-xl cursor-pointer bg-black"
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

          {/* Content */}
          {post.content && (
            <div
              className="text-search my-10 line-clamp-6 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          )}

          {/* URL Link */}
          {post.url && (
            <div className="my-4">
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
                onClick={() => {
                  if (post.isUpvoted) {
                    handleVote("upvote"); // Click again to remove
                  } else if (post.isDownvoted) {
                    handleVote("downvote"); // Switch from down to up
                  } else {
                    handleVote("upvote"); // First upvote
                  }
                }}
                disabled={isVoting}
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
                onClick={() => {
                  if (post.isDownvoted) {
                    handleVote("downvote"); // Click again to remove
                  } else if (post.isUpvoted) {
                    handleVote("upvote"); // Switch from up to down
                  } else {
                    handleVote("downvote"); // First downvote
                  }
                }}
                disabled={isVoting}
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
                handleSave();
              }}
              disabled={isSaving}
              className={`text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px] ${
                post.isSaved ? "text-yellow-500" : ""
              }`}
            >
              <AwardOutlineIcon
                className={`hover:text-orange-500 ${
                  post.isSaved ? "text-yellow-500" : "text-content-title"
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
        </div>

        {openCmment ? (
          <div className="w-full flex flex-col justify-end border  border-layout mt-4 rounded-2xl p-3">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="w-full min-h-[45px] resize-none border-none outline-none bg-transparent text-input "
              placeholder="Nhập bình luận"
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => setOpenCmment(false)}
                className="text-search text-[13px] font-semibold h-[32px] rounded-3xl bg-gray-500 px-[10px] min-w-[75px]"
              >
                <span className="text-white">Cancel</span>
              </button>
              <button
                onClick={handleSubmitComment}
                disabled={isSubmittingComment || !commentText.trim()}
                className="text-search text-[13px] font-semibold h-[32px] rounded-3xl bg-btn-detail-post-popup px-[10px] ml-auto min-w-[75px]"
              >
                <span className="text-white">
                  {isSubmittingComment ? "Posting..." : "Comment"}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div
            onClick={() => (isLoggedIn ? setOpenCmment(true) : null)}
            className="w-full min-h-[41px] rounded-full border border-content-title mt-4 px-3 items-center flex hover:bg-tab-hover"
          >
            <p className="text-search text-[17px] font-semibold">
              {isLoggedIn ? "Bình luận" : "Đăng nhập để bình luận"}
            </p>
          </div>
        )}
        <Comment
          key={`${id}-${commentRefreshKey}`}
          newComment={newComment}
          triggerLoadMore={triggerLoadMore > 0}
          onLoadComplete={() => setIsLoadingMoreComments(false)}
        />
      </div>

      <InforPoPup post={post} />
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
