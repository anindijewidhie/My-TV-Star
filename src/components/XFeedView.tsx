import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { BroadcastPostRecord, CharacterProfile, GameState, View } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { TvLogo } from './TvLogo';
import { parseHeightCm } from '../utils/metricSizing';
import {
  Tv,
  Home,
  Search,
  PlusCircle,
  MessageSquare,
  Repeat,
  Heart,
  BarChart2,
  Play,
  Edit3,
  Trash2,
  DollarSign,
  Flame,
  Sun,
  Moon,
  LogIn,
  LogOut,
  CopyPlus,
  Globe,
  Lock,
} from 'lucide-react';

interface XFeedViewProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  mergedRoster: CharacterProfile[];
  firebaseUser: User | null;
  cloudPosts: BroadcastPostRecord[];
  themeStyle: any;
  onOpenNewStarCustomizer: () => void;
  onEditStar: (star: CharacterProfile) => void;
  onPlayStarInStudio: (star: CharacterProfile) => void;
  onDeleteStar: (star: CharacterProfile) => void | Promise<void>;
  onNavigateView: (view: View) => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCreateCloudPost: (star: CharacterProfile, text: string) => Promise<void>;
  onEngageCloudPost: (post: BroadcastPostRecord, type: 'like' | 'repost') => Promise<void>;
}

type EraFilter = 'all' | 'hybrid' | '90s' | '00s';
type OwnershipFilter = 'all' | 'mine' | 'community';

export const XFeedView: React.FC<XFeedViewProps> = ({
  gameState,
  setGameState,
  mergedRoster,
  firebaseUser,
  cloudPosts,
  themeStyle,
  onOpenNewStarCustomizer,
  onEditStar,
  onPlayStarInStudio,
  onDeleteStar,
  onNavigateView,
  onSignInGoogle,
  onSignOut,
  onCreateCloudPost,
  onEngageCloudPost,
}) => {
  const [activeTab, setActiveTab] = useState<'forYou' | 'roster'>('forYou');
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [composeText, setComposeText] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [selectedStarIdForPost, setSelectedStarIdForPost] = useState<string>(
    mergedRoster[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [engagedLocalIds, setEngagedLocalIds] = useState<Record<string, { liked?: boolean; reposted?: boolean }>>({});

  const [localSamplePosts, setLocalSamplePosts] = useState<
    Array<{
      id: string;
      starId: string;
      authorName?: string;
      text: string;
      timestamp: string;
      likes: number;
      liked?: boolean;
      reposts: number;
      reposted?: boolean;
      replies: number;
      views: string;
    }>
  >([
    {
      id: 'p-1',
      starId: mergedRoster[0]?.id || 'star-1',
      authorName: 'mytvstar.id Network',
      text: 'Ooh Mama! Just styled the pompadour for prime-time broadcast on mytvstar.id! Who wants an autograph?',
      timestamp: '15m',
      likes: 1240,
      reposts: 312,
      replies: 89,
      views: '45.2K',
    },
    {
      id: 'p-2',
      starId: mergedRoster[1]?.id || 'star-2',
      authorName: 'Townsville Bureau',
      text: 'Townsville emergency broadcast: Supervillain ratings are down 98% thanks to Chemical X!',
      timestamp: '1h',
      likes: 3890,
      reposts: 954,
      replies: 240,
      views: '120.8K',
    },
  ]);

  const effectiveSelectedStar =
    mergedRoster.find((s) => s.id === selectedStarIdForPost) || mergedRoster[0];

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeText.trim() || !effectiveSelectedStar) return;

    if (firebaseUser) {
      setIsPosting(true);
      try {
        await onCreateCloudPost(effectiveSelectedStar, composeText);
        setComposeText('');
      } finally {
        setIsPosting(false);
      }
      return;
    }

    const newPost = {
      id: 'p-' + Date.now(),
      starId: effectiveSelectedStar.id,
      authorName: gameState.currentProducer,
      text: composeText,
      timestamp: 'Just now',
      likes: 1,
      liked: true,
      reposts: 0,
      replies: 0,
      views: '1',
    };

    setLocalSamplePosts([newPost, ...localSamplePosts]);
    setComposeText('');
  };

  const toggleLikeSamplePost = (postId: string) => {
    setLocalSamplePosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    );
  };

  const toggleRepostSamplePost = (postId: string) => {
    setLocalSamplePosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              reposted: !p.reposted,
              reposts: p.reposted ? p.reposts - 1 : p.reposts + 1,
            }
          : p
      )
    );
  };

  const handleDeleteClick = async (star: CharacterProfile) => {
    await onDeleteStar(star);
    setConfirmDeleteId(null);
  };

  const q = searchQuery.toLowerCase();
  const filteredRoster = mergedRoster.filter((s) => {
    if (ownershipFilter === 'mine') {
      const isMine = firebaseUser ? s.creatorUid === firebaseUser.uid : !s.isStarter;
      if (!isMine) return false;
    } else if (ownershipFilter === 'community') {
      const isOtherPlayer =
        Boolean(s.creatorUid) && (!firebaseUser || s.creatorUid !== firebaseUser.uid);
      if (!isOtherPlayer) return false;
    }

    const matchesSearch =
      s.profile.name.toLowerCase().includes(q) ||
      s.profile.stageTitle.toLowerCase().includes(q) ||
      (s.creatorName || '').toLowerCase().includes(q) ||
      s.profile.contract.preferredGenre.toLowerCase().includes(q) ||
      s.profile.appearance.avatarStyle.toLowerCase().includes(q) ||
      s.profile.appearance.gender.toLowerCase().includes(q) ||
      (s.profile.appearance.raceEthnicity || '').toLowerCase().includes(q) ||
      (s.profile.appearance.raceMix || []).some((m) =>
        m.phenotype.toLowerCase().includes(q)
      ) ||
      (s.profile.appearance.bodyShape || '').toLowerCase().includes(q) ||
      (s.profile.appearance.bodySize || '').toLowerCase().includes(q) ||
      (s.profile.appearance.bodyType || '').toLowerCase().includes(q) ||
      (s.profile.outfit.outfit || '').toLowerCase().includes(q) ||
      (s.profile.outfit.backdropStyle || '').toLowerCase().includes(q) ||
      `${parseHeightCm(s.profile.appearance.height, s.profile.appearance.heightCm)} cm`.includes(q);

    if (!matchesSearch) return false;
    if (eraFilter === 'all') return true;
    const genreAndLook = `${s.profile.contract.preferredGenre} ${s.profile.outfit.outfit} ${s.profile.outfit.badge} ${s.profile.stageTitle} ${s.profile.bio}`.toLowerCase();
    if (eraFilter === 'hybrid') {
      return (
        genreAndLook.includes('late night') ||
        genreAndLook.includes('runway') ||
        genreAndLook.includes('hybrid') ||
        genreAndLook.includes('prime')
      );
    }
    if (eraFilter === '90s') {
      return (
        genreAndLook.includes('townsville') ||
        genreAndLook.includes('powerpuff') ||
        genreAndLook.includes('johnny') ||
        genreAndLook.includes('dexter') ||
        genreAndLook.includes('90s') ||
        genreAndLook.includes('cul-de-sac')
      );
    }
    return (
      genreAndLook.includes('titans') ||
      genreAndLook.includes('samurai') ||
      genreAndLook.includes('knd') ||
      genreAndLook.includes('ben 10') ||
      genreAndLook.includes('foster') ||
      genreAndLook.includes('2000s') ||
      genreAndLook.includes('chowder') ||
      genreAndLook.includes('news') ||
      genreAndLook.includes('cyber')
    );
  });

  const isDark = gameState.theme === 'dark';

  return (
    <div
      className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} font-sans flex flex-col selection:bg-[#FF00FF] selection:text-[#0D0D12]`}
    >
      {/* 1990s–2000s Cartoon Network Checkerboard + Fuchsia Pentadic Ribbon */}
      <div className="h-2 w-full flex sticky top-0 z-50">
        <div className="w-28 sm:w-44 h-full cn-checker-sm border-r-2 border-[#0D0D12] shrink-0" />
        <div className="flex-1 h-full townsville-stripe" />
      </div>

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 flex-1">
        {/* ================= LEFT SIDEBAR NAVIGATION ================= */}
        <aside className="md:col-span-3 lg:col-span-3 border-r-[3px] border-[#0D0D12] dark:border-white/25 p-4 lg:p-6 flex flex-col justify-between md:sticky md:top-2 md:h-[calc(100vh-8px)] select-none overflow-y-auto">
          <div className="space-y-5">
            {/* Brand Lockup */}
            <button
              type="button"
              onClick={() => onNavigateView('home')}
              className="w-full flex items-center gap-3 cursor-pointer group p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-left"
            >
              <TvLogo size="md" />
              <div className="flex flex-col min-w-0">
                <span className="font-bebas text-3xl tracking-tight leading-none truncate">
                  MY TV <span className="text-[#C800C8] dark:text-[#FF4DFF]">STAR</span>
                </span>
                <span className="text-[10px] font-mono font-bold text-[#2652FF] dark:text-[#5278FF] truncate">
                  mytvstar.id · 90s–00s Hub
                </span>
              </div>
            </button>

            {/* Navigation Menu */}
            <nav className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveTab('forYou')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bebas text-2xl tracking-wide border-2 transition-colors whitespace-nowrap cn-press ${
                  activeTab === 'forYou'
                    ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12] cn-shadow-sm'
                    : 'border-transparent hover:border-[#0D0D12] dark:hover:border-white/30'
                }`}
              >
                <Home className="w-5 h-5 shrink-0" />
                <span className="hidden lg:inline">Home Feed</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('roster')}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bebas text-2xl tracking-wide border-2 transition-colors whitespace-nowrap cn-press ${
                  activeTab === 'roster'
                    ? 'bg-[#2652FF] text-white border-[#0D0D12] cn-shadow-sm'
                    : 'border-transparent hover:border-[#0D0D12] dark:hover:border-white/30'
                }`}
              >
                <Tv className="w-5 h-5 shrink-0" />
                <span className="hidden lg:inline">Talent Roster</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateView('donation')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bebas text-2xl tracking-wide border-2 border-transparent hover:border-[#0D0D12] dark:hover:border-white/30 transition-colors whitespace-nowrap cn-press"
              >
                <DollarSign className="w-5 h-5 text-[#008A52] dark:text-[#00FF99] shrink-0" />
                <span className="hidden lg:inline">Support &amp; Grants</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setGameState((p) => ({
                    ...p,
                    theme: p.theme === 'dark' ? 'light' : 'dark',
                  }))
                }
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bebas text-2xl tracking-wide border-2 border-transparent hover:border-[#0D0D12] dark:hover:border-white/30 transition-colors whitespace-nowrap cn-press"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-[#99FF00] shrink-0" />
                ) : (
                  <Moon className="w-5 h-5 shrink-0" />
                )}
                <span className="hidden lg:inline">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </nav>

            {/* Treasury Card in Pentadic Chartreuse */}
            <div className="rounded-xl border-[3px] border-[#0D0D12] bg-[#99FF00] text-[#0D0D12] cn-shadow-sm hidden lg:block overflow-hidden">
              <div className="h-2 w-full cn-checker-sm border-b-2 border-[#0D0D12]" />
              <div className="p-4">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-75">
                  Network Treasury
                </div>
                <div className="font-bebas text-4xl leading-none mt-1 tabular-nums">
                  ${gameState.money.toFixed(2)}
                </div>
                <div className="text-[11px] font-bold mt-1 opacity-80">+$5.00 every 10 mins live</div>
              </div>
            </div>

            {/* Create New Star CTA in Pentadic Spring Mint */}
            <button
              type="button"
              onClick={onOpenNewStarCustomizer}
              className="w-full py-3.5 px-4 rounded-xl font-bebas text-2xl border-[3px] border-[#0D0D12] bg-[#00FF99] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors flex items-center justify-center gap-2 cn-shadow-sm whitespace-nowrap cn-press"
            >
              <PlusCircle className="w-5 h-5 shrink-0" />
              <span className="hidden lg:inline">Create Star</span>
            </button>
          </div>

          {/* Producer & Cloud Auth Badge */}
          <div className="p-3 rounded-xl border-2 border-[#0D0D12] dark:border-white/30 bg-zinc-100 dark:bg-zinc-900 space-y-2.5 mt-6">
            <div className="flex items-center gap-3">
              <div className="bg-[#FF00FF] text-[#0D0D12] w-9 h-9 rounded-lg border-2 border-[#0D0D12] flex items-center justify-center font-bebas text-lg shrink-0">
                {firebaseUser ? (firebaseUser.displayName?.[0] || 'P').toUpperCase() : 'ID'}
              </div>
              <div className="hidden lg:flex flex-col overflow-hidden flex-1">
                <span className="text-xs font-mono font-bold truncate">
                  {firebaseUser?.displayName || gameState.currentProducer}
                </span>
                <span className="text-[11px] opacity-65 truncate">
                  {firebaseUser ? 'Signed in · Cloud Synced' : 'Guest · mytvstar.id'}
                </span>
              </div>
            </div>
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut().catch(() => {});
                }}
                className="w-full py-1.5 px-2.5 rounded-lg border-2 border-[#0D0D12] dark:border-white/30 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FF3300] hover:text-white transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignInGoogle().catch(() => {});
                }}
                className="w-full py-1.5 px-2.5 rounded-lg border-2 border-[#0D0D12] bg-[#00FF99] text-[#0D0D12] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#99FF00] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Sign In With Google</span>
              </button>
            )}
          </div>
        </aside>

        {/* ================= CENTER MAIN FEED COLUMN ================= */}
        <main className="md:col-span-9 lg:col-span-6 border-r-[3px] border-[#0D0D12] dark:border-white/25 flex flex-col min-h-screen">
          {/* Feed Header Tabs */}
          <div className="sticky top-2 z-40 bg-white dark:bg-[#0C0A12] border-b-[3px] border-[#0D0D12] dark:border-white/25 flex items-center h-14 select-none">
            <button
              type="button"
              onClick={() => setActiveTab('forYou')}
              className={`flex-1 h-full font-bebas text-2xl flex items-center justify-center relative whitespace-nowrap ${
                activeTab === 'forYou'
                  ? 'text-[#C800C8] dark:text-[#FF4DFF]'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <span>For You</span>
              {activeTab === 'forYou' && (
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#FF00FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`flex-1 h-full font-bebas text-2xl flex items-center justify-center relative whitespace-nowrap ${
                activeTab === 'roster'
                  ? 'text-[#2652FF] dark:text-[#5278FF]'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <span>Network Stars ({mergedRoster.length})</span>
              {activeTab === 'roster' && (
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#2652FF]" />
              )}
            </button>
          </div>

          {/* Broadcast Composer (For You Tab) */}
          {activeTab === 'forYou' && (
            <div className="p-4 sm:p-5 border-b-[3px] border-[#0D0D12] dark:border-white/25 bg-zinc-50 dark:bg-zinc-900/40">
              <form onSubmit={handleCreatePost} className="space-y-3">
                <div className="flex gap-3 items-start">
                  {effectiveSelectedStar && (
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                      <AvatarVisual
                        profile={effectiveSelectedStar.profile}
                        size="xs"
                        framing="portrait"
                      />
                    </div>
                  )}

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold opacity-65">Post as</span>
                      <select
                        value={effectiveSelectedStar?.id || ''}
                        onChange={(e) => setSelectedStarIdForPost(e.target.value)}
                        className="text-xs font-bold p-1.5 rounded-md border-2 border-[#0D0D12] dark:border-white/30 bg-white dark:bg-zinc-900 outline-none max-w-[230px]"
                      >
                        {mergedRoster.map((star) => (
                          <option key={star.id} value={star.id}>
                            {star.profile.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      value={composeText}
                      onChange={(e) => setComposeText(e.target.value)}
                      placeholder="Share a live studio update with all players on mytvstar.id..."
                      rows={2}
                      className="w-full p-3 rounded-xl border-2 border-[#0D0D12] dark:border-white/30 bg-white dark:bg-zinc-900 text-sm outline-none resize-none focus:border-[#FF00FF]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <span className="text-xs font-medium opacity-65">
                    {firebaseUser
                      ? 'Publishes live to all players on the network'
                      : 'Sign in with Google to broadcast to all players'}
                  </span>

                  <button
                    type="submit"
                    disabled={!composeText.trim() || isPosting}
                    className="px-5 py-2 rounded-lg font-bebas text-xl border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#99FF00] transition-colors disabled:opacity-40 whitespace-nowrap cn-press"
                  >
                    {isPosting ? 'Broadcasting...' : 'Broadcast Post'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Live Community & Showcase Broadcast Posts (For You Tab) */}
          {activeTab === 'forYou' && (
            <div className="divide-y-[3px] divide-[#0D0D12]/15 dark:divide-white/15">
              {cloudPosts.map((post) => {
                const star =
                  mergedRoster.find((s) => s.id === post.starId) || mergedRoster[0];
                if (!star) return null;
                const localState = engagedLocalIds[post.id] || {};

                return (
                  <article
                    key={post.id}
                    className="p-4 sm:p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors space-y-3"
                  >
                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <AvatarVisual profile={star.profile} size="xs" framing="portrait" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-bebas text-2xl leading-none">
                            {post.starName || star.profile.name}
                          </span>
                          <span className="opacity-60 font-mono">
                            by {post.authorName}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="text-[#008A52] dark:text-[#00FF99] font-bold">
                            Live Network Post
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">{post.text}</p>

                        <div className="p-3 rounded-xl border-2 border-[#0D0D12]/20 dark:border-white/20 bg-zinc-100 dark:bg-zinc-900 text-xs font-medium flex items-center justify-between gap-3">
                          <span className="italic truncate">
                            "{star.profile.contract.catchphrase}"
                          </span>
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="px-3.5 py-1.5 rounded-lg font-bebas text-lg bg-[#2652FF] text-white border-2 border-[#0D0D12] hover:bg-[#00FF99] hover:text-[#0D0D12] transition-colors flex items-center gap-1 shrink-0 whitespace-nowrap cn-press"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Launch Studio</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-bold opacity-75 pt-1 tabular-nums">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="flex items-center gap-1.5 hover:text-[#2652FF] dark:hover:text-[#5278FF] transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Perform</span>
                          </button>
                          <button
                            type="button"
                            disabled={!firebaseUser || localState.reposted}
                            onClick={() => {
                              setEngagedLocalIds((prev) => ({
                                ...prev,
                                [post.id]: { ...prev[post.id], reposted: true },
                              }));
                              onEngageCloudPost(post, 'repost').catch(() => {});
                            }}
                            className={`flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                              localState.reposted
                                ? 'text-[#008A52] dark:text-[#00FF99]'
                                : 'hover:text-[#008A52] dark:hover:text-[#00FF99]'
                            }`}
                          >
                            <Repeat className="w-4 h-4" />
                            <span>{post.repostsCount}</span>
                          </button>
                          <button
                            type="button"
                            disabled={!firebaseUser || localState.liked}
                            onClick={() => {
                              setEngagedLocalIds((prev) => ({
                                ...prev,
                                [post.id]: { ...prev[post.id], liked: true },
                              }));
                              onEngageCloudPost(post, 'like').catch(() => {});
                            }}
                            className={`flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                              localState.liked
                                ? 'text-[#C800C8] dark:text-[#FF4DFF]'
                                : 'hover:text-[#C800C8] dark:hover:text-[#FF4DFF]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${localState.liked ? 'fill-current' : ''}`} />
                            <span>{post.likesCount}</span>
                          </button>
                          <span className="flex items-center gap-1.5">
                            <BarChart2 className="w-4 h-4" />
                            <span>{star.playCount ?? 0} plays</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              {localSamplePosts.map((post) => {
                const star =
                  mergedRoster.find((s) => s.id === post.starId) || mergedRoster[0];
                if (!star) return null;

                return (
                  <article
                    key={post.id}
                    className="p-4 sm:p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors space-y-3"
                  >
                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <AvatarVisual profile={star.profile} size="xs" framing="portrait" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-bebas text-2xl leading-none">
                            {star.profile.name}
                          </span>
                          <span className="opacity-60 font-mono">
                            @{star.profile.name.toLowerCase().replace(/\s+/g, '_')}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="opacity-60">{post.timestamp}</span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="text-[#B800B8] dark:text-[#FF4DFF] font-bold">
                            {star.profile.appearance.avatarStyle}
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">{post.text}</p>

                        <div className="p-3 rounded-xl border-2 border-[#0D0D12]/20 dark:border-white/20 bg-zinc-100 dark:bg-zinc-900 text-xs font-medium flex items-center justify-between gap-3">
                          <span className="italic truncate">
                            "{star.profile.contract.catchphrase}"
                          </span>
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="px-3.5 py-1.5 rounded-lg font-bebas text-lg bg-[#2652FF] text-white border-2 border-[#0D0D12] hover:bg-[#00FF99] hover:text-[#0D0D12] transition-colors flex items-center gap-1 shrink-0 whitespace-nowrap cn-press"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Launch Studio</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-bold opacity-75 pt-1 tabular-nums">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="flex items-center gap-1.5 hover:text-[#2652FF] dark:hover:text-[#5278FF] transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>{post.replies}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRepostSamplePost(post.id)}
                            className={`flex items-center gap-1.5 transition-colors ${
                              post.reposted
                                ? 'text-[#008A52] dark:text-[#00FF99]'
                                : 'hover:text-[#008A52] dark:hover:text-[#00FF99]'
                            }`}
                          >
                            <Repeat className="w-4 h-4" />
                            <span>{post.reposts}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLikeSamplePost(post.id)}
                            className={`flex items-center gap-1.5 transition-colors ${
                              post.liked
                                ? 'text-[#C800C8] dark:text-[#FF4DFF]'
                                : 'hover:text-[#C800C8] dark:hover:text-[#FF4DFF]'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${post.liked ? 'fill-current' : ''}`} />
                            <span>{post.likes}</span>
                          </button>
                          <span className="flex items-center gap-1.5">
                            <BarChart2 className="w-4 h-4" />
                            <span>{post.views}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Featured Network Roster Section Header + Ownership & Era Filters */}
          <div className="bg-[#99FF00] text-[#0D0D12] border-y-[3px] border-[#0D0D12]">
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-4 h-7 cn-checker-sm border-2 border-[#0D0D12] shrink-0" />
                <span className="font-bebas text-3xl tracking-wide truncate">
                  Network Cast ({filteredRoster.length})
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenNewStarCustomizer}
                className="text-sm font-bebas tracking-wide bg-[#FF00FF] text-[#0D0D12] px-4 py-1.5 rounded-lg border-2 border-[#0D0D12] hover:bg-[#0D0D12] hover:text-white transition-colors whitespace-nowrap shrink-0 cn-press"
              >
                + Add Star
              </button>
            </div>

            {/* Ownership & Era Filters */}
            <div className="px-4 pb-3 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Players & Cast' },
                  { id: 'mine', label: 'My Stars' },
                  { id: 'community', label: 'Community Stars' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOwnershipFilter(tab.id as OwnershipFilter)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border-2 border-[#0D0D12] transition-colors whitespace-nowrap ${
                      ownershipFilter === tab.id
                        ? 'bg-[#2652FF] text-white'
                        : 'bg-white text-[#0D0D12] hover:bg-zinc-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All Eras' },
                  { id: 'hybrid', label: 'Prime Time & Runway' },
                  { id: '90s', label: '90s Toon Eras' },
                  { id: '00s', label: '2000s Action' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setEraFilter(f.id as EraFilter)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border-2 border-[#0D0D12] transition-colors whitespace-nowrap ${
                      eraFilter === f.id
                        ? 'bg-[#0D0D12] text-[#99FF00]'
                        : 'bg-white/90 text-[#0D0D12] hover:bg-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y-[3px] divide-[#0D0D12]/15 dark:divide-white/15 flex-1">
            {filteredRoster.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="font-bebas text-3xl">No stars match current filters</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setEraFilter('all');
                    setOwnershipFilter('all');
                  }}
                  className="px-4 py-2 rounded-lg border-2 border-[#0D0D12] bg-[#2652FF] text-white font-bebas text-xl"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredRoster.map((star) => {
                const isOwnCloudStar = Boolean(
                  firebaseUser && star.creatorUid && star.creatorUid === firebaseUser.uid
                );
                const canDelete = isOwnCloudStar || (!star.creatorUid && !star.isStarter);
                const canDirectEdit = isOwnCloudStar || (!star.creatorUid && !star.isStarter);

                return (
                  <div
                    key={star.id}
                    className="p-5 sm:p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row gap-6 items-center">
                      {/* Full Human-Proportioned Character Frame */}
                      <div className="w-40 h-56 shrink-0">
                        <AvatarVisual
                          profile={star.profile}
                          size="full"
                          framing="full"
                          className="rounded-xl cn-shadow-sm"
                        />
                      </div>

                      <div className="flex-1 space-y-3 text-center sm:text-left min-w-0">
                        <div>
                          <div className="text-xs font-mono text-[#B800B8] dark:text-[#FF4DFF] font-bold flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5">
                            <span>{star.profile.stageTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span>Level {star.level}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isOwnCloudStar
                                ? `Your Star (${star.isPublic !== false ? 'Public' : 'Private'})`
                                : star.creatorName
                                ? `Created by ${star.creatorName}`
                                : 'Official Showcase'}
                            </span>
                            {typeof star.playCount === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-[#2652FF] dark:text-[#5278FF]">
                                  {star.isPublic === false ? (
                                    <Lock className="w-3 h-3" />
                                  ) : (
                                    <Globe className="w-3 h-3" />
                                  )}
                                  {star.playCount} Plays
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-bebas text-4xl sm:text-5xl leading-none mt-1">
                            {star.profile.name}
                          </h3>
                          <p className="text-sm opacity-75 line-clamp-2 mt-1.5">{star.profile.bio}</p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-medium opacity-80">
                          <span>{star.profile.appearance.gender}</span>
                          {star.profile.appearance.raceEthnicity && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{star.profile.appearance.raceEthnicity}</span>
                            </>
                          )}
                          {(star.profile.appearance.bodyShape || star.profile.appearance.bodySize) && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>
                                {[
                                  star.profile.appearance.bodyShape,
                                  star.profile.appearance.bodySize,
                                  `${parseHeightCm(star.profile.appearance.height, star.profile.appearance.heightCm)} cm`,
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{star.profile.outfit.outfit}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-bold text-[#008A52] dark:text-[#00FF99] tabular-nums">
                            ${star.earnings.toFixed(2)} earned
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="px-5 py-2 rounded-lg font-bebas text-2xl border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#99FF00] transition-colors flex items-center gap-1.5 whitespace-nowrap cn-press"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>Live Studio</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditStar(star)}
                            className="px-4 py-2 rounded-lg font-bebas text-xl border-2 border-[#0D0D12] dark:border-white/30 bg-white dark:bg-zinc-900 hover:bg-[#2652FF] hover:text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cn-press"
                          >
                            {canDirectEdit ? (
                              <>
                                <Edit3 className="w-4 h-4" />
                                <span>Customize</span>
                              </>
                            ) : (
                              <>
                                <CopyPlus className="w-4 h-4" />
                                <span>Remix &amp; Customize</span>
                              </>
                            )}
                          </button>

                          {canDelete &&
                            (confirmDeleteId === star.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClick(star)}
                                  className="px-3 py-2 rounded-lg bg-[#FF3300] text-white font-bebas text-lg border-2 border-[#0D0D12]"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-3 py-2 rounded-lg border-2 border-current font-bebas text-lg"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(star.id)}
                                className="p-2.5 rounded-lg border-2 border-[#FF3300] text-[#FF3300] hover:bg-[#FF3300] hover:text-white transition-colors"
                                title="Delete Star"
                                aria-label={`Remove ${star.profile.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>

        {/* ================= RIGHT SIDEBAR ================= */}
        <aside className="hidden lg:block lg:col-span-3 p-6 space-y-6 sticky top-2 h-[calc(100vh-8px)] overflow-y-auto select-none">
          {/* Search Box */}
          <div className="p-3 rounded-xl border-[3px] border-[#0D0D12] dark:border-white/30 bg-white dark:bg-[#161220] flex items-center gap-2.5">
            <Search className="w-4 h-4 opacity-50 shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stars, outfits, phenotypes..."
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>

          {/* Studio Rewards Card in Pentadic Electric Azure */}
          <div className="rounded-2xl border-[3px] border-[#0D0D12] bg-[#2652FF] text-white overflow-hidden cn-shadow">
            <div className="h-2.5 w-full cn-checker-sm border-b-2 border-[#0D0D12]" />
            <div className="p-5 space-y-3">
              <h3 className="font-bebas text-3xl leading-none">Prime-Time Perks</h3>
              <p className="text-xs font-medium leading-relaxed text-white/90">
                Stream live at mytvstar.id to earn $5.00 every 10 minutes. Customize 35 apparel styles
                and full metric body &amp; facial proportions.
              </p>
              <button
                type="button"
                onClick={() => onNavigateView('donation')}
                className="w-full py-2.5 rounded-lg font-bebas text-xl border-2 border-[#0D0D12] bg-[#99FF00] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors cn-press"
              >
                Network Support
              </button>
            </div>
          </div>

          {/* Trending 90s–2000s Channels */}
          <div className="rounded-2xl border-[3px] border-[#0D0D12] dark:border-white/30 p-4 space-y-3 bg-white dark:bg-[#161220] cn-shadow-sm">
            <h3 className="font-bebas text-3xl border-b-2 border-[#0D0D12]/15 dark:border-white/15 pb-2 flex items-center justify-between">
              <span>90s–00s Channels</span>
              <Flame className="w-5 h-5 text-[#FF3300]" />
            </h3>

            <div className="space-y-1.5 text-xs">
              {[
                { cat: '1998 · Townsville', tag: 'Blossom', count: '142.5K broadcasts' },
                { cat: '1997 · Prime Time', tag: 'Johnny Bravo', count: '98.4K broadcasts' },
                { cat: '1996 · Science Lab', tag: 'Dexter', count: '76.2K broadcasts' },
                { cat: '2003 · Jump City', tag: 'Teen Titans', count: '64.9K broadcasts' },
                { cat: 'Modern Studio', tag: 'ZEPETO', count: '112.0K broadcasts' },
              ].map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => setSearchQuery(item.tag)}
                  className="w-full text-left p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <span className="opacity-55 text-[10px] block">{item.cat}</span>
                  <span className="font-bold block text-sm">#{item.tag.replace(/\s+/g, '')}</span>
                  <span className="opacity-60 text-[11px]">{item.count}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] font-mono opacity-60">mytvstar.id · © 2026 My TV Star Network</p>
        </aside>
      </div>
    </div>
  );
};
