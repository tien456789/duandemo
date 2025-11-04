import React from "react";

export function SkeletonPostItem() {
  return (
    <div className="animate-pulse border-y border-content w-full min-h-[250px] py-[23px] xl:px-[20px]">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-700"></div>
          <div className="w-24 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
          <div className="w-16 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        </div>
        <div className="w-20 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
      </div>

      {/* Title */}
      <div className="w-3/4 h-6 bg-gray-300 dark:bg-gray-700 rounded mb-3"></div>
      <div className="w-1/2 h-6 bg-gray-300 dark:bg-gray-700 rounded mb-4"></div>

      {/* Image/Voice/Gallery placeholder */}
      <div className="w-full h-64 bg-gray-300 dark:bg-gray-700 rounded-xl mb-4"></div>

      {/* Content */}
      <div className="space-y-2 mb-4">
        <div className="w-full h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        <div className="w-full h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        <div className="w-3/4 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <div className="w-16 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="w-16 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="w-20 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
      </div>
    </div>
  );
}

export function SkeletonPostList({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonPostItem key={index} />
      ))}
    </>
  );
}

export function SkeletonCommentItem() {
  return (
    <div className="animate-pulse mb-6">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-700"></div>
        <div className="w-32 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        <div className="w-20 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
      </div>
      <div className="space-y-2 mb-3">
        <div className="w-full h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
        <div className="w-3/4 h-4 bg-gray-300 dark:bg-gray-700 rounded"></div>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-16 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="w-16 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="w-20 h-8 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
      </div>
    </div>
  );
}

export function SkeletonCommentList({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCommentItem key={index} />
      ))}
    </>
  );
}
