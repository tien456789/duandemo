import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import TextContent from "../components/AddPost/TextContent";
import { createPost, ICreatePostParams } from "../api/post";
import { uploadMultipleFiles } from "../api/upload";
import useAuth from "../hooks/useAuth";

function AddPost() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Get user info from localStorage
  const username = localStorage.getItem("username");
  const avatar = localStorage.getItem("avatar");

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return;
    const next = Array.from(fileList).filter(
      (f) => /^image\//.test(f.type) || /^video\//.test(f.type)
    );
    setFiles((prev) => [...prev, ...next]);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const previews = useMemo(
    () =>
      files.map((f) => ({
        file: f,
        url: URL.createObjectURL(f),
        isImage: /^image\//.test(f.type),
      })),
    [files]
  );

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Tiêu đề là bắt buộc");
      return;
    }

    if (!isLoggedIn) {
      setError("Vui lòng đăng nhập để tạo bài đăng");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      let mediaIds: string[] = [];

      // Upload files if any
      if (files.length > 0) {
        const uploadResponse = await uploadMultipleFiles(files);
        if (uploadResponse.success) {
          mediaIds = uploadResponse.data.map((file) => file.fileId);
        } else {
          throw new Error("Lỗi khi upload files");
        }
      }

      // Create post data - allow multiple content types
      const postData: ICreatePostParams = {
        title: title.trim(),
        mediaIds: mediaIds.length > 0 ? mediaIds : undefined,
      };

      // Add content if text is provided
      if (content.trim()) {
        postData.content = content.trim();
      }

      // Add URL if link is provided
      if (url.trim()) {
        postData.url = url.trim();
      }

      // Create post
      const response = await createPost(postData);

      if (response.success) {
        // Navigate to the created post
        navigate(`/post/${response.data.id}`);
      } else {
        throw new Error("Lỗi khi tạo bài đăng");
      }
    } catch (err: any) {
      console.error("Error creating post:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Có lỗi xảy ra khi tạo bài đăng"
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className=" bg-layout gap-4  pl-[5%] w-full h-full py-4">
      <div className="w-full xl:w-[70%]">
        <p className="text-2xl font-bold text-search h-12">Create post</p>
        <button className="rounded-full px-[10px] h-[40px] flex items-center gap-2 text-primary bg-tab-active hover:bg-tab-hover">
          <img
            src={
              avatar ||
              "https://www.redditstatic.com/avatars/defaults/v2/avatar_default_0.png"
            }
            className="w-[24px] rounded-full"
          />
          <p className="font-semibold text-[13px]">
            u/{username || "Anonymous"}
          </p>
        </button>
        <div className="flex items-center mt-5 gap-2">
          <p className="text-search text-[14px] font-medium">
            Tạo bài đăng với nội dung phong phú
          </p>
        </div>

        <div className="w-full space-y-4 text-input my-9">
          <label className="block relative">
            <input
              type="text"
              placeholder=" "
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="peer w-full h-[56px] text-input px-4 rounded-xl bg-transparent border border-content focus:outline-none 
      focus:outline focus:outline-[2px] focus:outline-blue-700"
            />
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 px-2 text-secondary transition-all duration-150
        peer-placeholder-shown:top-1/2 
        peer-placeholder-shown:text-base 
        peer-focus:top-2 
        peer-focus:-translate-y-1/2 
        peer-focus:text-xs 
        peer-placeholder-shown:text-secondary 
        peer-not-placeholder-shown:top-2 
        peer-not-placeholder-shown:-translate-y-1/2 
        peer-not-placeholder-shown:text-xs
        rounded"
            >
              Tiêu đề
            </span>
          </label>
        </div>

        {/* Text Content - Always visible */}
        <div className="w-full">
          <TextContent content={content} setContent={setContent} />
        </div>

        {/* Images & Video Upload - Always visible */}
        <div className="w-full">
          <div
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            className={`w-full rounded-[20px] border border-dashed border-content bg-tab-popular-menu text-input flex items-center justify-center h-[180px] md:h-[220px] relative transition-colors ${
              dragActive ? "bg-tab-hover" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-secondary">
                Drag and Drop or upload media
              </span>
              <label className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-full bg-tab-active">
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => handleFiles(e.target.files)}
                />
                {/* upload cloud icon */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7 18C4.79086 18 3 16.2091 3 14C3 11.9665 4.51521 10.2781 6.4687 10.0312C7.21663 7.71863 9.44273 6 12 6C14.7614 6 17 8.23858 17 11H17.5C19.433 11 21 12.567 21 14.5C21 16.433 19.433 18 17.5 18H7Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M12 12V8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M9.5 10.5L12 8L14.5 10.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </label>
            </div>
          </div>

          {previews.length > 0 && (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {previews.map((p, idx) => (
                <div
                  key={idx}
                  className="relative group border border-content rounded-xl overflow-hidden bg-content"
                >
                  {p.isImage ? (
                    <img src={p.url} className="w-full h-40 object-cover" />
                  ) : (
                    <video
                      src={p.url}
                      className="w-full h-40 object-cover"
                      controls
                    />
                  )}
                  <button
                    onClick={() =>
                      setFiles((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    aria-label="Remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Link URL - Always visible */}
        <div className="w-full space-y-4 text-input">
          <label className="block relative">
            <input
              type="url"
              placeholder=" "
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="peer w-full h-[56px] text-input px-4 rounded-xl bg-transparent  border border-content focus:bg-[] focus:outline focus:outline-[2px] 
             focus:outline-blue-700"
            />
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 px-2 text-secondary transition-all duration-150 
        peer-placeholder-shown:top-1/2 
        peer-placeholder-shown:text-base 
        peer-focus:top-2 
        peer-focus:-translate-y-1/2 
        peer-focus:text-xs 
        peer-placeholder-shown:text-secondary rounded"
            >
              Link URL (Optional)
            </span>
          </label>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        <div className="ml-auto flex items-start justify-end mt-4">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || !title.trim()}
            className={`w-[60px] h-[40px] rounded-xl font-semibold ${
              isSubmitting || !title.trim()
                ? "bg-gray-400 text-gray-600 cursor-not-allowed"
                : "bg-btn-post bg-btn-post-text hover:bg-blue-600"
            }`}
          >
            {isSubmitting ? "..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddPost;
