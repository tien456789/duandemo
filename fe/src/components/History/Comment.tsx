import {
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  UpvoteOutlineIcon,
} from "../../assets/icon/Interact";
import React, { useState, useEffect } from "react";
import { getUserComments, IComment } from "../../api/profile";
import { getUserId } from "../../utils/jwt";

type CommentNode = {
  id: string;
  author: string;
  text: string;
  depth?: number;
  children?: CommentNode[];
};

const sampleTree: CommentNode = {
  id: "c1",
  author: "u/author1",
  text: "Comment 1 (depth = 0)",
  depth: 0,
  children: [
    {
      id: "c1-1",
      author: "u/reply1",
      text: "Reply 1 (depth = 1)",
      depth: 1,
      children: [
        {
          id: "c1-1-1",
          author: "u/reply1_1",
          text: "Reply 1.1 (depth = 2)",
          depth: 2,
        },
      ],
    },
    {
      id: "c1-2",
      author: "u/reply2",
      text: "Reply 2 (depth = 1)",
      depth: 1,
    },
  ],
};

function DepthIndent({ depth }: { depth: number }) {
  if (!depth) return null;
  return <div style={{ width: depth * 24 }} />; // 24px per depth level for clearer gutters
}

function CommentItem({ node }: { node: CommentNode }) {
  const [openInput, setOpenInput] = useState(false);
  const depth = node.depth ?? 0;
  return (
    <div className="w-full">
      <div className="flex">
        <DepthIndent depth={depth} />
        <div className="flex-1">
          <div className="">
            <div className="flex items-center gap-2 mb-1">
              <img
                src="https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                alt="avatar"
                className="w-6 h-6 rounded-full"
              />
              <span className="text-[15px] font-semibold text-primary">
                {node.author}
              </span>
              <span className="text-[12px] text-search-user">•</span>
              <span className="text-[12px] text-search-user">now</span>
            </div>
            <p className="text-search text-[14px]">{node.text}</p>
            <div className="mt-2 flex items-center gap-3">
              <button className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full  text-content-title h-[32px]">
                <UpvoteOutlineIcon
                  className="text-content-title hover:text-orange-500"
                  size={16}
                />
                119
                <DownvoteOutlineIcon
                  className="text-content-title hover:text-blue-500"
                  size={16}
                />
              </button>
              <button
                onClick={() => setOpenInput(true)}
                className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full  text-content-title h-[32px]"
              >
                <CommentOutlineIcon
                  className="text-content-title hover:text-orange-500"
                  size={16}
                />
                reply
              </button>
            </div>
            {openInput && (
              <div className="w-full flex flex-col justify-end border  border-layout mt-4 rounded-2xl p-3">
                <textarea
                  className="w-full min-h-[45px] resize-none border-none outline-none bg-transparent text-input "
                  placeholder="Nhập bình luận"
                />
                <button
                  onClick={() => setOpenInput(false)}
                  className="text-search text-[13px] font-semibold h-[32px]  rounded-3xl bg-btn-detail-post-popup px-[10px] ml-auto min-w-[75px]"
                >
                  <span className="text-white"> Comment</span>
                </button>
              </div>
            )}
          </div>
          {node.children && node.children.length > 0 && (
            <div className="mt-3 relative">
              {/* Vertical line from parent down through all replies */}
              <div
                className="absolute top-0 bottom-0 border-content"
                style={{ left: 12, borderLeftWidth: 1 }}
              />
              <div className="space-y-3">
                {node.children.map((child) => (
                  <div key={child.id} className="flex gap-2">
                    {/* left gutter (relative to position elbows) */}
                    <div className="relative" style={{ width: 28 }}>
                      {/* Curved L elbow */}
                      <span
                        className="absolute border-content rounded-tl"
                        style={{
                          left: 12,
                          top: 18,
                          width: 14,
                          height: 14,
                          borderTopWidth: 1,
                          borderLeftWidth: 1,
                        }}
                      />
                      {/* Short horizontal connector into child box */}
                      <span
                        className="absolute border-content"
                        style={{
                          left: 26,
                          top: 18,
                          width: 12,
                          borderTopWidth: 1,
                        }}
                      />
                    </div>
                    <div className="flex-1 relative">
                      <CommentItem node={child} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CommentHistory() {
  const [comments, setComments] = useState<IComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const username = localStorage.getItem("username");
        if (!username) {
          setError("Username not found");
          setLoading(false);
          return;
        }

        const response = await getUserComments(username);
        if (response.success) {
          setComments(response.data.comments || []);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to fetch comments");
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, []);

  if (loading) {
    return (
      <div className="w-full mt-3 flex items-center justify-center py-8">
        <p className="text-secondary">Loading comments...</p>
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

  if (comments.length === 0) {
    return (
      <div className="w-full mt-3 flex items-center justify-center py-8">
        <p className="text-secondary">No comments found</p>
      </div>
    );
  }

  return (
    <div className="w-full mt-3 space-y-4">
      {comments.map((comment) => (
        <div key={comment.id} className="border-b border-content pb-4">
          <div className="flex items-center gap-2 mb-2">
            <img
              src={
                comment.author.avatar ||
                "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
              }
              alt="avatar"
              className="w-6 h-6 rounded-full"
            />
            <span className="text-[15px] font-semibold text-primary">
              u/{comment.author.username}
            </span>
            <span className="text-[12px] text-search-user">•</span>
            <span className="text-[12px] text-search-user">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
          </div>
          <p className="text-search text-[14px] mb-2">{comment.content}</p>
          <div className="text-[12px] text-search-user mb-2">
            On post: <span className="text-primary">{comment.post.title}</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full text-content-title h-[32px]">
              <UpvoteOutlineIcon
                className="text-content-title hover:text-orange-500"
                size={16}
              />
              {comment.upvoteCount}
              <DownvoteOutlineIcon
                className="text-content-title hover:text-blue-500"
                size={16}
              />
            </button>
            <button className="text-[12px] bg-btn-hover-icon font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full text-content-title h-[32px]">
              <CommentOutlineIcon
                className="text-content-title hover:text-orange-500"
                size={16}
              />
              reply
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CommentHistory;
