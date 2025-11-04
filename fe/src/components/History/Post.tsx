import {
  AwardOutlineIcon,
  CommentOutlineIcon,
  DownvoteOutlineIcon,
  ShareNewOutlineIcon,
  UpvoteOutlineIcon,
} from "../../assets/icon/Interact";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { OverflowHorizontalIcon } from "../../assets/icon/HeaderIcon";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { getUserPosts, IPost } from "../../api/profile";

import "swiper/css";
import "swiper/css/navigation";
import "react-image-lightbox/style.css";
import Lightbox from "react-image-lightbox";
import { SkeletonPostList } from "../SkeletonPost";

export default function Post() {
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const username = localStorage.getItem("username");
        if (!username) {
          setError("Username not found");
          setLoading(false);
          return;
        }

        const response = await getUserPosts(username);
        if (response.success) {
          setPosts(response.data.posts || []);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to fetch posts");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-full">
        <SkeletonPostList count={5} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center py-8">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center py-8">
        <p className="text-secondary">No posts found</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
}

function PostItem({ post }: { post: IPost }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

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
    <div className="w-full h-full">
      <Link
        to={`/post/${post.id}`}
        className="block hover:bg-tab-hover relative py-[23px] xl:px-[20px] border-y border-content w-full min-h-[250px]"
      >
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
            <p className="text-search text-[12px] font-semibold">
              u/{post.author.username}
            </p>
            {post.group && (
              <>
                <p className="text-search-user text-[12px]">•</p>
                <p className="text-search text-[12px] font-semibold">
                  r/{post.group.name}
                </p>
              </>
            )}
            <p className="text-search-user text-[12px]">•</p>
            <p className="text-search-user text-[12px]">
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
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

        {/* Swiper gallery */}
        {mediaItems.length > 0 && (
          <div className="w-full mt-3">
            <Swiper
              modules={[Navigation]}
              navigation
              slidesPerView={1}
              className="rounded-xl w-full"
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

        <div className="flex items-center gap-3 mt-4">
          <button className="text-[12px] font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
            <UpvoteOutlineIcon
              className="text-content-title hover:text-orange-500"
              size={16}
            />
            {post.upvoteCount}
            <DownvoteOutlineIcon
              className="text-content-title hover:text-blue-500"
              size={16}
            />
          </button>
          <button className="text-[12px] font-semibold flex items-center gap-2 justify-between min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
            <CommentOutlineIcon
              className="text-content-title hover:text-orange-500"
              size={16}
            />
            {post.commentCount}
          </button>
          <button className="text-[12px] font-semibold flex items-center gap-2 justify-center min-w-[50px] px-[7px] rounded-full bg-btn-interact text-content-title h-[32px]">
            <AwardOutlineIcon
              className="text-content-title hover:text-orange-500"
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
      {isOpen && imageList.length > 0 && (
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
