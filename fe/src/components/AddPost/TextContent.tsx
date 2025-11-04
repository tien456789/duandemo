import { useMemo } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

interface TextContentProps {
  content: string;
  setContent: (content: string) => void;
}

export default function TextContent({ content, setContent }: TextContentProps) {
  const modules = useMemo(
    () => ({
      toolbar: [
        ["bold", "italic"],
        ["link", "image"],
        [{ list: "bullet" }],
        ["code-block"],
      ],
      // keep keyboard default
    }),
    []
  );

  const formats = useMemo(
    () => ["bold", "italic", "link", "image", "list", "bullet", "code-block"],
    []
  );

  return (
    <div className="w-full rounded-2xl shadow-sm  border border-content">
      <ReactQuill
        theme="snow"
        value={content}
        onChange={setContent}
        modules={modules}
        formats={formats}
        placeholder=""
        className="text-input rounded-2xl"
      />
    </div>
  );
}
