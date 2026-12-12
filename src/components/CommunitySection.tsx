import React, { useState } from 'react';
import { MessageSquare, ThumbsUp, Send } from 'lucide-react';
import { CommunityPost, Contributor } from '../types';

interface CommunitySectionProps {
  posts: CommunityPost[];
  contributors: Contributor[];
  onOpenCommunityModal?: (postId?: string) => void;
}

export const CommunitySection: React.FC<CommunitySectionProps> = ({
  posts,
  contributors,
  onOpenCommunityModal,
}) => {
  const [activePostList, setActivePostList] = useState(posts);
  const [newCommentInput, setNewCommentInput] = useState('');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

  const handleLike = (postId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newLiked = new Set(likedPosts);
    if (newLiked.has(postId)) {
      newLiked.delete(postId);
      setActivePostList((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount - 1 } : p))
      );
    } else {
      newLiked.add(postId);
      setActivePostList((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likesCount: p.likesCount + 1 } : p))
      );
    }
    setLikedPosts(newLiked);
  };

  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim()) return;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      title: newCommentInput.trim(),
      author: 'You (Reader)',
      authorAvatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      timeAgo: 'Just now',
      commentsCount: 0,
      likesCount: 1,
    };
    setActivePostList([newPost, ...activePostList]);
    setNewCommentInput('');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Community
        </h2>
        <button
          id="community-join-discuss-btn"
          onClick={() => onOpenCommunityModal?.()}
          className="text-xs sm:text-sm font-medium text-zinc-400 hover:text-purple-400 transition-colors cursor-pointer"
        >
          All Discussions
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Column: Discussion Threads */}
        <div className="md:col-span-7 space-y-3">
          {activePostList.slice(0, 3).map((post) => {
            const isLiked = likedPosts.has(post.id);
            return (
              <div
                key={post.id}
                id={`community-post-${post.id}`}
                onClick={() => onOpenCommunityModal?.(post.id)}
                className="p-3.5 rounded-2xl bg-[#13111d] border border-purple-900/30 hover:border-purple-600/50 transition-all duration-200 cursor-pointer flex items-start gap-3 group"
              >
                {/* Author Avatar with Level Glow */}
                <div className="relative flex-shrink-0">
                  <img
                    src={post.authorAvatar}
                    alt={post.author}
                    className="w-10 h-10 rounded-full object-cover border border-purple-800/60"
                  />
                  {post.authorLevel && (
                    <span className="absolute -bottom-1 -right-1 text-[9px] bg-purple-900 text-purple-200 px-1 rounded-full border border-purple-700">
                      {post.authorLevel}
                    </span>
                  )}
                </div>

                {/* Post Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-purple-300 transition-colors line-clamp-2">
                    {post.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2 text-[11px] text-zinc-400">
                    <span className="truncate">
                      @{post.author} • {post.timeAgo}
                    </span>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      <button
                        onClick={(e) => handleLike(post.id, e)}
                        className={`flex items-center gap-1 transition-colors ${
                          isLiked ? 'text-purple-400' : 'hover:text-purple-400'
                        }`}
                      >
                        <ThumbsUp className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{post.likesCount}</span>
                      </button>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {post.commentsCount}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Quick Discussion Input */}
          <form onSubmit={handleAddPost} className="relative flex items-center">
            <input
              type="text"
              id="community-quick-post-input"
              value={newCommentInput}
              onChange={(e) => setNewCommentInput(e.target.value)}
              placeholder="Share a thought with the community..."
              className="w-full text-xs sm:text-sm rounded-xl bg-[#141221] border border-purple-900/30 px-3.5 py-2.5 pr-10 text-white placeholder-zinc-500 focus:outline-none focus:border-purple-600 transition-colors"
            />
            <button
              type="submit"
              id="community-quick-post-submit"
              className="absolute right-2 p-1.5 rounded-lg text-purple-400 hover:text-white hover:bg-purple-600 transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Right Column: Top Contributors Sub-Card matching screenshot */}
        <div className="md:col-span-5 rounded-2xl bg-[#13111d] border border-purple-900/30 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-purple-950/50 mb-3">
              <span className="text-xs sm:text-sm font-bold text-white">
                Top Contributors
              </span>
              <span className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider">
                Weekly
              </span>
            </div>

            <div className="space-y-2.5">
              {contributors.slice(0, 4).map((contributor) => (
                <div
                  key={contributor.id}
                  className="flex items-center justify-between text-xs py-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-4 text-center font-bold text-zinc-400 text-xs">
                      {contributor.rank}
                    </span>
                    <img
                      src={contributor.avatar}
                      alt={contributor.name}
                      className="w-7 h-7 rounded-full object-cover border border-purple-900"
                    />
                    <span className="font-semibold text-zinc-200 truncate">
                      {contributor.name}
                    </span>
                  </div>

                  <span className="text-[11px] font-bold text-purple-400 bg-purple-950/60 border border-purple-800/40 px-2 py-0.5 rounded-full">
                    Lv. {contributor.level}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            id="view-leaderboard-btn"
            onClick={() => onOpenCommunityModal?.()}
            className="w-full mt-4 py-2 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-800/40 hover:border-purple-600/60 text-purple-300 hover:text-white text-xs font-semibold transition-all text-center cursor-pointer"
          >
            View Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
};
