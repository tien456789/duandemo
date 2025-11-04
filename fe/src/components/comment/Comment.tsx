import {
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  UpvoteOutlineIcon,
} from "../../assets/icon/Interact";
import { useState, useEffect, useCallback } from "react";
import { getPostComments, createComment, IComment } from "../../api/comment";
import { voteComment } from "../../api/likeandsave";
import { useParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { SkeletonCommentList } from "../SkeletonPost";

function CommentItem({
  comment,
  onReplyCreated,
  onCommentUpdated,
}: {
  comment: IComment;
  onReplyCreated?: (newReply: IComment) => void;
  onCommentUpdated?: (updatedComment: IComment) => void;
}) {
  const { isLoggedIn } = useAuth();
  const [openInput, setOpenInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVoting, setIsVoting] = useState(false);
  const [replies, setReplies] = useState<IComment[]>(comment.replies || []);
  const [currentComment, setCurrentComment] = useState<IComment>(comment);
  const { id: postId } = useParams<{ id: string }>();

  // Sync comment when prop changes
  useEffect(() => {
    setCurrentComment(comment);
  }, [comment]);

  // Debug: Log vote status
  useEffect(() => {
    console.log("🔍 Comment vote status:", {
      commentId: currentComment.id,
      isUpvoted: currentComment.isUpvoted,
      isDownvoted: currentComment.isDownvoted,
      upvoteCount: currentComment.upvoteCount,
      downvoteCount: currentComment.downvoteCount,
    });
  }, [
    currentComment.id,
    currentComment.isUpvoted,
    currentComment.isDownvoted,
    currentComment.upvoteCount,
    currentComment.downvoteCount,
  ]);

  const handleReply = async () => {
    if (!replyText.trim() || !postId || isSubmitting) return;

    try {
      setIsSubmitting(true);
      console.log("💬 Creating reply for comment:", comment.id);
      const response = await createComment({
        postId,
        content: replyText,
        parentId: comment.id,
      });
      console.log("✅ Reply created successfully:", response);

      // Add the new reply to local state immediately
      if (response.success && response.data) {
        const newReply = response.data;
        setReplies((prev) => [...prev, newReply]);
        console.log("➕ Added reply to local state:", newReply);
      }

      setReplyText("");
      setOpenInput(false);

      // Trigger refresh of comments list
      if (onReplyCreated) {
        console.log("🔄 Calling onReplyCreated callback...");
        onReplyCreated(response.data);
      } else {
        console.log("❌ onReplyCreated callback not provided");
      }
    } catch (err) {
      console.error("Failed to create reply:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVote = async (type: "upvote" | "downvote") => {
    if (isVoting) return;

    try {
      setIsVoting(true);
      const response = await voteComment(comment.id, type);

      if (response.success && response.data) {
        // Update comment vote counts and status immediately
        const updatedComment = {
          ...currentComment,
          upvoteCount: response.data.upvoteCount,
          downvoteCount: response.data.downvoteCount,
          isUpvoted: response.data.isUpvoted,
          isDownvoted: response.data.isDownvoted,
        };

        // Update local comment state
        setCurrentComment(updatedComment);

        // Notify parent component to update the comment in the list
        if (onCommentUpdated) {
          onCommentUpdated(updatedComment);
        }
      }
    } catch (err) {
      console.error("Failed to vote comment:", err);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="flex">
        <div className="flex-1">
          <div className="">
            <div className="flex items-center gap-2 mb-1">
              <img
                src={
                  currentComment.author.avatar ||
                  "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                }
                alt="avatar"
                className="w-6 h-6 rounded-full"
              />
              <span className="text-[15px] font-semibold text-primary">
                u/{currentComment.author.username}
              </span>
              <span className="text-[12px] text-search-user">•</span>
              <span className="text-[12px] text-search-user">
                {new Date(currentComment.createdAt).toLocaleDateString()}
              </span>
            </div>
            <p className="text-search text-[14px]">{currentComment.content}</p>
            {isLoggedIn && (
              <div className="mt-2 flex items-center gap-3">
                <div className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full text-content-title h-[32px]">
                  <button
                    onClick={() => {
                      if (currentComment.isUpvoted) {
                        handleVote("upvote"); // Click again to remove
                      } else if (currentComment.isDownvoted) {
                        handleVote("downvote"); // Switch from down to up
                      } else {
                        handleVote("upvote"); // First upvote
                      }
                    }}
                    disabled={isVoting}
                    className={`flex items-center gap-1 ${
                      currentComment.isUpvoted ? "text-orange-500" : ""
                    }`}
                  >
                    <UpvoteOutlineIcon
                      className={`hover:text-orange-500 ${
                        currentComment.isUpvoted
                          ? "!text-orange-500"
                          : "text-content-title"
                      }`}
                      size={16}
                    />
                    {currentComment.upvoteCount}
                  </button>

                  <button
                    onClick={() => {
                      if (currentComment.isDownvoted) {
                        handleVote("downvote"); // Click again to remove
                      } else if (currentComment.isUpvoted) {
                        handleVote("upvote"); // Switch from up to down
                      } else {
                        handleVote("downvote"); // First downvote
                      }
                    }}
                    disabled={isVoting}
                    className={`${
                      currentComment.isDownvoted ? "text-blue-500" : ""
                    }`}
                  >
                    <DownvoteOutlineIcon
                      className={`hover:text-blue-500 ${
                        currentComment.isDownvoted
                          ? "!text-blue-500"
                          : "text-content-title"
                      }`}
                      size={16}
                    />
                  </button>
                </div>
                <button
                  onClick={() => setOpenInput(true)}
                  className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full text-content-title h-[32px]"
                >
                  <CommentOutlineIcon
                    className="text-content-title hover:text-orange-500"
                    size={16}
                  />
                  reply
                </button>
              </div>
            )}
            {!isLoggedIn && (
              <div className="mt-2 flex items-center gap-3">
                <span className="text-[12px] text-search-user">
                  {currentComment.upvoteCount} upvotes
                </span>
                <span className="text-[12px] text-search-user">
                  {currentComment.replies?.length || 0} replies
                </span>
              </div>
            )}
            {openInput && (
              <div className="w-full flex flex-col justify-end border border-layout mt-4 rounded-2xl p-3">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full min-h-[45px] resize-none border-none outline-none bg-transparent text-input"
                  placeholder="Nhập bình luận"
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => setOpenInput(false)}
                    className="text-search text-[13px] font-semibold h-[32px] rounded-3xl bg-gray-500 px-[10px] min-w-[75px]"
                  >
                    <span className="text-white">Cancel</span>
                  </button>
                  <button
                    onClick={handleReply}
                    disabled={isSubmitting || !replyText.trim()}
                    className="text-search text-[13px] font-semibold h-[32px] rounded-3xl bg-btn-detail-post-popup px-[10px] ml-auto min-w-[75px]"
                  >
                    <span className="text-white">
                      {isSubmitting ? "Posting..." : "Reply"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
          {replies && replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {replies.map((reply) => (
                <div
                  key={reply.id}
                  className="ml-6 border-l-2 border-gray-300 pl-4"
                >
                  <CommentItem comment={reply} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Comment({
  refreshKey,
  newComment,
  triggerLoadMore,
  onLoadComplete,
}: {
  refreshKey?: number;
  newComment?: any;
  triggerLoadMore?: boolean;
  onLoadComplete?: () => void;
}) {
  const { id: postId } = useParams<{ id: string }>();
  const [comments, setComments] = useState<IComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showLoadingSkeleton, setShowLoadingSkeleton] = useState(false);

  // Debug: Log when component mounts/unmounts
  useEffect(() => {
    console.log("🔄 Comment component mounted for postId:", postId);
    return () => {
      console.log("🔄 Comment component unmounted for postId:", postId);
    };
  }, [postId]);

  useEffect(() => {
    const fetchComments = async () => {
      if (!postId) return;

      console.log(
        "🔄 Fetching comments for postId:",
        postId,
        "refreshKey:",
        refreshKey
      );
      try {
        setLoading(true);
        setPage(1);
        setComments([]); // Reset comments when postId changes
        setError(""); // Reset error
        const response = await getPostComments(postId, 1);
        console.log("📝 Comments response:", response);
        if (response.success) {
          setComments(response.data);
          // Use pagination from backend
          if (response.pagination) {
            const hasMoreData =
              response.pagination.page < response.pagination.totalPages;
            setHasMore(hasMoreData);
            console.log(
              "📝 Comments loaded:",
              response.data.length,
              "comments",
              "hasMore:",
              hasMoreData
            );
          } else {
            setHasMore(response.data.length === 10); // Fallback
            console.log(
              "📝 Comments loaded:",
              response.data.length,
              "comments"
            );
          }
        }
      } catch (err: any) {
        console.error("❌ Failed to fetch comments:", err);
        setError(err.response?.data?.message || "Failed to fetch comments");
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [postId, refreshKey]);

  // Add new comment to the list when received
  useEffect(() => {
    if (newComment) {
      console.log("➕ Adding new comment to list:", newComment);
      setComments((prev) => [newComment, ...prev]);
    }
  }, [newComment]);

  const loadMoreComments = useCallback(async () => {
    if (!postId || !hasMore || loadingMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      const response = await getPostComments(postId, nextPage);

      if (response.success) {
        setComments((prev) => [...prev, ...response.data]);
        setPage(nextPage);

        // Use pagination from backend
        if (response.pagination) {
          const hasMoreData =
            response.pagination.page < response.pagination.totalPages;
          setHasMore(hasMoreData);
          console.log(
            "📝 Loaded more comments:",
            response.data.length,
            "hasMore:",
            hasMoreData
          );
        } else {
          setHasMore(response.data.length === 10); // Fallback
          console.log("📝 Loaded more comments:", response.data.length);
        }

        // Notify parent that load is complete after minimum 0.5s
        setTimeout(() => {
          setShowLoadingSkeleton(false);
          if (onLoadComplete) {
            onLoadComplete();
          }
        }, 500);
      }
    } catch (err: any) {
      console.error("❌ Failed to load more comments:", err);
      // Notify parent that load is complete even on error after 0.5s
      setTimeout(() => {
        setShowLoadingSkeleton(false);
        if (onLoadComplete) {
          onLoadComplete();
        }
      }, 500);
    } finally {
      setLoadingMore(false);
    }
  }, [postId, hasMore, loadingMore, page, onLoadComplete]);

  // Listen to triggerLoadMore prop from parent
  useEffect(() => {
    console.log("👂 triggerLoadMore prop changed:", {
      triggerLoadMore,
      hasMore,
      loadingMore,
    });
    if (triggerLoadMore && hasMore && !loadingMore) {
      console.log("🔄 Auto-loading more comments...");
      setShowLoadingSkeleton(true); // Show skeleton
      loadMoreComments();
    }
  }, [triggerLoadMore, hasMore, loadingMore, loadMoreComments]);

  if (loading) {
    return (
      <div className="w-full mt-3">
        <SkeletonCommentList count={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full mt-3 flex items-center justify-center py-8">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full mt-3">
      {/* Comments list */}
      {comments.length === 0 ? (
        <div className="w-full flex items-center justify-center py-8">
          <p className="text-secondary">No comments yet</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReplyCreated={(newReply) => {
                  console.log(
                    "🔄 Reply created, updating comment state...",
                    newReply
                  );
                  // Update the specific comment's replies in the comments array
                  setComments((prev) =>
                    prev.map((c) =>
                      c.id === comment.id
                        ? { ...c, replies: [...(c.replies || []), newReply] }
                        : c
                    )
                  );
                }}
                onCommentUpdated={(updatedComment) => {
                  console.log("🔄 Comment updated:", updatedComment);
                  // Update the comment in the comments array
                  setComments((prev) =>
                    prev.map((c) =>
                      c.id === updatedComment.id ? updatedComment : c
                    )
                  );
                }}
              />
            ))}

            {/* Skeleton loading */}
            {showLoadingSkeleton && (
              <div className="mt-4">
                <SkeletonCommentList count={3} />
              </div>
            )}
          </div>

          {/* Loading indicator */}
          {loadingMore && !showLoadingSkeleton && (
            <div className="w-full flex justify-center mt-4">
              <div className="flex items-center gap-2 text-blue-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                <span>Loading more comments...</span>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Comment;
