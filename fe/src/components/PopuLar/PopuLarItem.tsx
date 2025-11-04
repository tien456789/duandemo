import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { getTrendingPosts, IPost } from "../../api/post";

function PopuLarItem() {
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrendingPosts = async () => {
      try {
        setLoading(true);
        const response = await getTrendingPosts({ limit: 5 });
        if (response.success) {
          setPosts(response.data.posts);
        } else {
          setError("Failed to fetch trending posts");
        }
      } catch (err) {
        console.error("Error fetching trending posts:", err);
        setError("Failed to fetch trending posts");
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingPosts();
  }, []);

  if (loading) {
    return (
      <div className="w-[300px] min-h-[250px] bg-tab-popular rounded-xl max-h-[calc(100vh-70px)] xl:block hidden">
        <div className="p-4 text-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-[300px] min-h-[250px] bg-tab-popular rounded-xl max-h-[calc(100vh-70px)] xl:block hidden">
        <div className="p-4 text-center text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="w-[300px] min-h-[250px] bg-tab-popular rounded-xl max-h-[calc(100vh-70px)] overflow-y-auto custom-scrollbar  xl:block hidden">
      {posts.map((post) => (
        <Link
          key={post.id}
          to={`/post/${post.id}`}
          className="block hover:bg-tab-hover pt-[23px] pb-[15px] px-[20px] border-y border-content w-full min-h-[50px]"
        >
          {/* Header */}
          <div className="w-full flex items-center gap-3">
            <div className="flex items-center gap-1">
              <img
                alt="logo"
                src={
                  post.group?.avatar ||
                  post.author.avatar ||
                  "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
                }
                className="w-[24px] rounded-full"
              />
              <p className="text-search text-[12px] font-extralight">
                {post.group
                  ? `r/${post.group.name}`
                  : `u/${post.author.username}`}
              </p>
              <p className="text-search-user text-[12px] font-extralight">•</p>
              <p className="text-search-user text-[12px] font-extralight">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-between items-start">
            {/* Title */}
            <p className="text-[15px] font-bold text-search-user line-clamp-2 flex-1">
              {post.title}
            </p>
            {post.media && post.media.length > 0 && (
              <img
                src={post.media[0].url}
                className="w-[80px] h-[72px] rounded-lg object-cover"
                alt="Post media"
              />
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-search-user text-[13px] font-extralight">
              {post.upvoteCount} upvotes
            </p>
            <p className="text-search-user text-[13px] font-extralight">
              {post.commentCount} comments
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default PopuLarItem;
