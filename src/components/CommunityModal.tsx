import React, { useState } from 'react';
import { X, MessageSquare, ThumbsUp, Send, Trophy, Sparkles } from 'lucide-react';
import { CommunityPost, Contributor } from '../types';

interface CommunityModalProps {
  isOpen: boolean;
  onClose: () => void;
  posts: CommunityPost[];
  contributors: Contributor[];
  initialPostId?: string;
}

export const CommunityModal: React.FC<CommunityModalProps> = ({
  isOpen,
  onClose,
  posts: initialPosts,
  contributors,
  initialPostId,
}) => {
  const [posts, setPosts] = useState<CommunityPost[]>(initialPosts);
  const [activePostId, setActivePostId] = useState<string>(
    initialPostId || initialPosts[0]?.id || ''
  );
  const [commentInput, setCommentInput] = useState('');
  const [commentsMap, setCommentsMap] = useState<Record<string, { author: string; text: string; time: string }[]>>({
    'post-1': [
      { author: 'SungJinWooFan', text: 'The animation for the Monarch battle is going to break the internet!', time: '1h ago' },
      { author: 'Arise_Shadows', text: 'I really hope they keep the art style consistent with DUBU’s masterpieces.', time: '45m ago' },
    ],
    'post-2': [
      { author: 'OdaLover', text: 'Gear 5 reveal was definitely one of the top 3 anime history moments.', time: '3h ago' },
    ],
    'post-3': [
      { author: 'GutsDeservedBetter', text: 'Guts from Berserk has the strongest character development in all of fiction.', time: '12h ago' },
    ],
  });

  if (!isOpen) return null;

  const currentPost = posts.find((p) => p.id === activePostId) || posts[0];
  const postComments = (currentPost && commentsMap[currentPost.id]) || [];

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !currentPost) return;

    const newComment = {
      author: 'You',
      text: commentInput.trim(),
      time: 'Just now',
    };

    setCommentsMap({
      ...commentsMap,
      [currentPost.id]: [...postComments, newComment],
    });

    setPosts((prev) =>
      prev.map((p) =>
        p.id === currentPost.id ? { ...p, commentsCount: p.commentsCount + 1 } : p
      )
    );

    setCommentInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl h-[85vh] rounded-3xl bg-[#110f1c] border border-purple-800/40 shadow-2xl flex flex-col overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-purple-950/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-950/60 border border-purple-800/40 text-purple-300">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white leading-tight">
                MangaVerse Community Hub
              </h3>
              <p className="text-xs text-zinc-400">
                Join anime & manga discussions with fellow otaku
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content split */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Column: Thread List */}
          <div className="w-full md:w-5/12 border-r border-purple-950/40 overflow-y-auto p-4 space-y-3">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider">
              Trending Discussions
            </h4>
            {posts.map((post) => (
              <div
                key={post.id}
                onClick={() => setActivePostId(post.id)}
                className={`p-3 rounded-2xl border cursor-pointer transition-all ${
                  post.id === currentPost?.id
                    ? 'bg-purple-950/50 border-purple-600'
                    : 'bg-[#151322] border-purple-900/20 hover:border-purple-800/40'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <img
                    src={post.authorAvatar}
                    alt={post.author}
                    className="w-6 h-6 rounded-full object-cover"
                  />
                  <span className="text-xs font-semibold text-zinc-300">
                    {post.author}
                  </span>
                  <span className="text-[10px] text-zinc-500">• {post.timeAgo}</span>
                </div>
                <h5 className="text-xs sm:text-sm font-bold text-white line-clamp-2">
                  {post.title}
                </h5>
                <div className="flex items-center gap-3 mt-2 text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="w-3 h-3 text-purple-400" /> {post.likesCount}
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> {post.commentsCount}
                  </span>
                </div>
              </div>
            ))}

            {/* Top Contributors Card */}
            <div className="pt-4 mt-4 border-t border-purple-950/40">
              <div className="flex items-center gap-2 mb-3 text-xs font-bold text-amber-400">
                <Trophy className="w-4 h-4" />
                <span>Hall of Fame Readers</span>
              </div>
              <div className="space-y-2">
                {contributors.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#161324]"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-zinc-400 text-xs w-4 text-center">
                        #{c.rank}
                      </span>
                      <img
                        src={c.avatar}
                        alt={c.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="font-medium text-white">{c.name}</span>
                    </div>
                    <span className="text-[11px] text-purple-300 font-bold">
                      Lv. {c.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Selected Thread & Replies */}
          {currentPost && (
            <div className="w-full md:w-7/12 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto bg-[#0d0b16]/60">
              <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                {/* Active Post Details */}
                <div className="p-4 rounded-2xl bg-[#171426] border border-purple-900/40 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={currentPost.authorAvatar}
                      alt={currentPost.author}
                      className="w-10 h-10 rounded-full object-cover border border-purple-600"
                    />
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {currentPost.author}
                      </h4>
                      <p className="text-[11px] text-zinc-400">
                        Posted {currentPost.timeAgo}
                      </p>
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {currentPost.title}
                  </h3>
                </div>

                {/* Replies header */}
                <div className="flex items-center justify-between pt-2">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                    Replies ({postComments.length})
                  </h4>
                </div>

                {/* Replies list */}
                <div className="space-y-3">
                  {postComments.map((comment, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#141220] border border-purple-900/20 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-300">
                          {comment.author}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {comment.time}
                        </span>
                      </div>
                      <p className="text-zinc-200 text-xs leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reply Form */}
              <form
                onSubmit={handleAddComment}
                className="mt-4 pt-3 border-t border-purple-950/40 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 rounded-xl bg-[#161324] border border-purple-900/40 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-600"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span>Post</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
