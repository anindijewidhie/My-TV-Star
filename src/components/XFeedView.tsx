import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { BroadcastPostRecord, CharacterProfile, GameState, View } from '../types';
import { AvatarVisual } from './AvatarVisual';
import { IsometricPlaceCanvas } from './IsometricPlaceCanvas';
import { TvLogo } from './TvLogo';
import { FourColorBar } from './FourColorBar';
import { WORLD_PLACES, WorldPlace } from '../data/worldPlaces';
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
  Sparkles,
  MapPin,
  X,
} from 'lucide-react';

interface XFeedViewProps {
  gameState: GameState;
  setGameState: React.Dispatch<React.SetStateAction<GameState>>;
  mergedRoster: CharacterProfile[];
  firebaseUser: User | null;
  cloudPosts: BroadcastPostRecord[];
  themeStyle: any;
  onOpenNewStarCustomizer: () => void;
  onOpenNewPlaceCreator?: () => void;
  onEditPlace?: (place: WorldPlace) => void;
  onDeletePlace?: (place: WorldPlace) => void | Promise<void>;
  allPlaces?: WorldPlace[];
  onEditStar: (star: CharacterProfile) => void;
  onPlayStarInStudio: (star: CharacterProfile) => void;
  onPlayStarInPlace?: (star: CharacterProfile, placeId: string) => void;
  onDeleteStar: (star: CharacterProfile) => void | Promise<void>;
  onNavigateView: (view: View) => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onCreateCloudPost: (star: CharacterProfile, text: string) => Promise<void>;
  onEngageCloudPost: (post: BroadcastPostRecord, type: 'like' | 'repost') => Promise<void>;
  initialEraFilter?: 'all' | 'hybrid' | '90s' | '00s';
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
  onOpenNewPlaceCreator,
  onEditPlace,
  onDeletePlace,
  allPlaces = WORLD_PLACES,
  onEditStar,
  onPlayStarInStudio,
  onPlayStarInPlace,
  onDeleteStar,
  onNavigateView,
  onSignInGoogle,
  onSignOut,
  onCreateCloudPost,
  onEngageCloudPost,
  initialEraFilter = 'all',
}) => {
  const [activeTab, setActiveTab] = useState<'forYou' | 'roster' | 'places'>(
    initialEraFilter !== 'all' ? 'roster' : 'forYou'
  );
  const [confirmDeletePlaceId, setConfirmDeletePlaceId] = useState<string | null>(null);
  const [eraFilter, setEraFilter] = useState<EraFilter>(initialEraFilter);
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [composeText, setComposeText] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [selectedStarIdForPost, setSelectedStarIdForPost] = useState<string>(
    mergedRoster[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [engagedLocalIds, setEngagedLocalIds] = useState<
    Record<string, { liked?: boolean; reposted?: boolean }>
  >({});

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
      `${parseHeightCm(s.profile.appearance.height, s.profile.appearance.heightCm)} cm`.includes(
        q
      );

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

  const trendingChannels = [
    { cat: 'Sister Franchise', tag: 'My Party World', count: 'Shared universe' },
    { cat: '519 Phenotypes', tag: 'PhenoPicky', count: 'Global studio presets' },
    { cat: '1998 · Townsville', tag: 'Blossom', count: '142.5K broadcasts' },
    { cat: '1997 · Prime Time', tag: 'Johnny Bravo', count: '98.4K broadcasts' },
    { cat: '1996 · Science Lab', tag: 'Dexter', count: '76.2K broadcasts' },
  ];

  return (
    <div
      className={`min-h-screen ${themeStyle.bg} ${themeStyle.text} font-sans flex flex-col selection:bg-[#FF00FF] selection:text-[#0D0D12]`}
    >
      {/* Full-Width 4-Color Square Color Theory Top Bar */}
      <div className="sticky top-0 z-50 w-full">
        <FourColorBar heightClass="h-2" />
      </div>

      {/* ================= MOBILE TOP HEADER (<768px) ================= */}
      <header className="md:hidden sticky top-1.5 z-40 h-14 px-3 zepeto-glass border-b border-[#0D0D12]/10 dark:border-white/15 flex items-center justify-between gap-2 bg-white/85 dark:bg-[#0B0912]/85">
        <button
          type="button"
          onClick={() => onNavigateView('home')}
          className="flex items-center min-w-0 text-left shrink-0"
        >
          <TvLogo size="sm" variant="mytvstar" layout="lockup" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="px-2.5 py-1 rounded-xl bg-[#FF8000] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-lg leading-none tabular-nums">
            ${gameState.money.toFixed(0)}
          </div>

          <button
            type="button"
            onClick={() =>
              setGameState((p) => ({
                ...p,
                theme: p.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-10 h-10 rounded-xl border border-[#0D0D12]/15 dark:border-white/15 bg-white/85 dark:bg-[#14101E] flex items-center justify-center"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#FF9E3D]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {firebaseUser ? (
            <button
              type="button"
              onClick={() => {
                onSignOut().catch(() => {});
              }}
              aria-label="Sign Out"
              className="w-10 h-10 rounded-xl border border-[#0D0D12]/15 dark:border-white/15 bg-white/85 dark:bg-[#14101E] flex items-center justify-center text-[#C25600] dark:text-[#FF9E3D]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onSignInGoogle().catch(() => {});
              }}
              className="h-10 px-3 rounded-xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] font-bebas text-base flex items-center gap-1 whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </header>

      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 flex-1">
        {/* ================= LEFT SIDEBAR (TABLET & DESKTOP) ================= */}
        <aside className="hidden md:flex md:col-span-3 lg:col-span-3 border-r border-[#0D0D12]/12 dark:border-white/15 p-3 lg:p-5 flex-col justify-between sticky top-1.5 h-[calc(100vh-6px)] select-none overflow-y-auto">
          <div className="space-y-4">
            {/* Shared Sister-Game Brand Lockup */}
            <button
              type="button"
              onClick={() => onNavigateView('home')}
              className="w-full flex items-center cursor-pointer group p-2 rounded-2xl hover:bg-white/70 dark:hover:bg-white/5 transition-colors text-left"
            >
              <TvLogo size="md" variant="mytvstar" layout="lockup" />
            </button>

            {/* Navigation Menu */}
            <nav className="space-y-1.5">
              <button
                type="button"
                onClick={() => onNavigateView('home')}
                className="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-brand text-lg lg:text-xl tracking-wide border border-transparent hover:bg-white/75 dark:hover:bg-white/5 transition-all whitespace-nowrap cn-press"
              >
                <Sparkles className="w-5 h-5 text-[#B800B8] dark:text-[#FF5CFF] shrink-0" />
                <span>Game Portal</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('forYou')}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-brand text-lg lg:text-xl tracking-wide border transition-all whitespace-nowrap cn-press ${
                  activeTab === 'forYou'
                    ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/20 cn-shadow-sm'
                    : 'border-transparent hover:bg-white/75 dark:hover:bg-white/5'
                }`}
              >
                <Home className="w-5 h-5 shrink-0" />
                <span>Feed</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('roster')}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-brand text-lg lg:text-xl tracking-wide border transition-all whitespace-nowrap cn-press ${
                  activeTab === 'roster'
                    ? 'bg-[#0068D6] text-white border-[#0068D6] cn-shadow-sm'
                    : 'border-transparent hover:bg-white/75 dark:hover:bg-white/5'
                }`}
              >
                <Tv className="w-5 h-5 shrink-0" />
                <span>Talent Cast</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateView('donation')}
                className="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-bebas text-xl lg:text-2xl tracking-wide border border-transparent hover:bg-white/75 dark:hover:bg-white/5 transition-all whitespace-nowrap cn-press"
              >
                <DollarSign className="w-5 h-5 text-[#008020] dark:text-[#2EE652] shrink-0" />
                <span>Support &amp; Grants</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setGameState((p) => ({
                    ...p,
                    theme: p.theme === 'dark' ? 'light' : 'dark',
                  }))
                }
                className="w-full min-h-[44px] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl font-bebas text-xl lg:text-2xl tracking-wide border border-transparent hover:bg-white/75 dark:hover:bg-white/5 transition-all whitespace-nowrap cn-press"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-[#FF9E3D] shrink-0" />
                ) : (
                  <Moon className="w-5 h-5 shrink-0" />
                )}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </nav>

            {/* Treasury Card (Solar Tangerine) */}
            <div className="rounded-3xl border border-[#0D0D12]/15 bg-[#FF8000] text-[#0D0D12] cn-shadow-sm overflow-hidden">
              <FourColorBar heightClass="h-2" />
              <div className="p-3.5 lg:p-4">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-80">
                  Network Treasury
                </div>
                <div className="font-bebas text-3xl lg:text-4xl leading-none mt-1 tabular-nums">
                  ${gameState.money.toFixed(2)}
                </div>
                <div className="text-[11px] font-semibold mt-1 opacity-85">
                  +$5.00 every 10 mins live
                </div>
              </div>
            </div>

            {/* Create New Star & New Place CTAs */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={onOpenNewStarCustomizer}
                className="w-full min-h-[48px] py-3 px-4 rounded-2xl font-bebas text-2xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] hover:bg-[#FF00FF] transition-colors flex items-center justify-center gap-2 cn-shadow-sm whitespace-nowrap cn-press"
              >
                <PlusCircle className="w-5 h-5 shrink-0" />
                <span>Create Star</span>
              </button>
              {onOpenNewPlaceCreator && (
                <button
                  type="button"
                  onClick={onOpenNewPlaceCreator}
                  className="w-full min-h-[44px] py-2.5 px-4 rounded-2xl font-bebas text-xl border border-[#0D0D12]/20 bg-[#FF8000] text-[#0D0D12] hover:bg-[#0080FF] hover:text-white transition-colors flex items-center justify-center gap-2 cn-shadow-sm whitespace-nowrap cn-press"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>Create Place</span>
                </button>
              )}
            </div>
          </div>

          {/* Producer & Cloud Auth Card */}
          <div className="p-3 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 space-y-2.5 mt-4">
            <div className="flex items-center gap-2.5">
              <div className="bg-[#FF00FF] text-[#0D0D12] w-9 h-9 rounded-2xl border border-[#0D0D12]/20 flex items-center justify-center font-bebas text-lg shrink-0">
                {firebaseUser ? (firebaseUser.displayName?.[0] || 'P').toUpperCase() : 'ID'}
              </div>
              <div className="flex flex-col overflow-hidden flex-1">
                <span className="text-xs font-mono font-bold truncate">
                  {firebaseUser?.displayName || gameState.currentProducer}
                </span>
                <span className="text-[11px] opacity-65 truncate">
                  {firebaseUser ? 'Cloud Synced' : 'Guest · mytvstar.id'}
                </span>
              </div>
            </div>
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut().catch(() => {});
                }}
                className="w-full min-h-[38px] py-1.5 px-2.5 rounded-xl border border-[#0D0D12]/15 dark:border-white/15 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignInGoogle().catch(() => {});
                }}
                className="w-full min-h-[38px] py-1.5 px-2.5 rounded-xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#FF8000] transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>Sign In With Google</span>
              </button>
            )}
          </div>
        </aside>

        {/* ================= CENTER MAIN FEED COLUMN ================= */}
        <main className="md:col-span-9 lg:col-span-6 lg:border-r border-[#0D0D12]/12 dark:border-white/15 flex flex-col min-h-screen pb-20 md:pb-8">
          {/* Feed Header Tabs */}
          <div className="sticky top-[62px] md:top-1.5 z-30 zepeto-glass border-b border-[#0D0D12]/12 dark:border-white/15 flex items-center h-13 select-none">
            <button
              type="button"
              onClick={() => setActiveTab('forYou')}
              className={`flex-1 h-full font-bebas text-2xl flex items-center justify-center relative whitespace-nowrap ${
                activeTab === 'forYou'
                  ? 'text-[#B800B8] dark:text-[#FF5CFF]'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <span>For You</span>
              {activeTab === 'forYou' && (
                <div className="absolute bottom-0 left-6 right-6 h-1 rounded-full bg-[#FF00FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('roster')}
              className={`flex-1 h-full font-bebas text-xl sm:text-2xl flex items-center justify-center relative whitespace-nowrap ${
                activeTab === 'roster'
                  ? 'text-[#005CC4] dark:text-[#4DA6FF]'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <span>Cast ({mergedRoster.length})</span>
              {activeTab === 'roster' && (
                <div className="absolute bottom-0 left-5 right-5 h-1 rounded-full bg-[#0080FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('places')}
              className={`flex-1 h-full font-bebas text-xl sm:text-2xl flex items-center justify-center relative whitespace-nowrap ${
                activeTab === 'places'
                  ? 'text-[#008020] dark:text-[#2EE652]'
                  : 'opacity-60 hover:opacity-100'
              }`}
            >
              <span>Places ({allPlaces.length})</span>
              {activeTab === 'places' && (
                <div className="absolute bottom-0 left-5 right-5 h-1 rounded-full bg-[#00E038]" />
              )}
            </button>
          </div>

          {/* Playable Places Strip — jump straight into any place in-game */}
          <div className="px-3 sm:px-5 py-2.5 border-b border-[#0D0D12]/10 dark:border-white/10 bg-white/60 dark:bg-[#14101E]/60">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-65 flex items-center gap-1 whitespace-nowrap shrink-0 pr-1">
                <MapPin className="w-3.5 h-3.5 text-[#008020] dark:text-[#2EE652]" />
                Play In:
              </span>
              {onOpenNewPlaceCreator && (
                <button
                  type="button"
                  onClick={onOpenNewPlaceCreator}
                  className="min-h-[34px] px-3 py-1 rounded-xl border border-[#0D0D12]/25 bg-[#0D0D12] text-white dark:bg-white dark:text-[#0D0D12] text-xs font-brand whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer hover:opacity-90"
                >
                  <PlusCircle className="w-3 h-3 shrink-0" />
                  <span>New Place</span>
                </button>
              )}
              {allPlaces.map((place) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    if (!effectiveSelectedStar) return;
                    if (onPlayStarInPlace) {
                      onPlayStarInPlace(effectiveSelectedStar, place.id);
                    } else {
                      onPlayStarInStudio(effectiveSelectedStar);
                    }
                  }}
                  className="min-h-[34px] px-3 py-1 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 text-xs font-brand whitespace-nowrap shrink-0 transition-transform hover:-translate-y-0.5 flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: place.accent,
                    color: place.textDark ? '#0D0D12' : '#FFFFFF',
                  }}
                >
                  <Play className="w-3 h-3 fill-current shrink-0" />
                  <span>{place.shortName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile + Tablet Inline Search & Channel Quick Filter (<lg) */}
          <div className="lg:hidden px-3 sm:px-5 pt-3 pb-2 space-y-2.5 border-b border-[#0D0D12]/10 dark:border-white/10">
            <div className="px-3.5 py-2 rounded-2xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 flex items-center gap-2.5 min-h-[44px]">
              <Search className="w-4 h-4 opacity-50 shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim() && activeTab !== 'roster') {
                    setActiveTab('roster');
                  }
                }}
                placeholder="Search stars, outfits, phenotypes, cm..."
                className="bg-transparent text-sm outline-none w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 rounded-lg opacity-60 hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {trendingChannels.map((ch) => (
                <button
                  key={ch.tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(ch.tag);
                    setActiveTab('roster');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                    searchQuery.toLowerCase() === ch.tag.toLowerCase()
                      ? 'bg-[#FF00FF] text-[#0D0D12] border-[#0D0D12]/20'
                      : 'zepeto-card border-[#0D0D12]/12 dark:border-white/15 hover:border-[#FF00FF]'
                  }`}
                >
                  #{ch.tag.replace(/\s+/g, '')}
                </button>
              ))}
            </div>
          </div>

          {/* Broadcast Composer (For You Tab) */}
          {activeTab === 'forYou' && (
            <div className="p-3.5 sm:p-5">
              <div className="p-4 sm:p-5 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow-sm">
                <form onSubmit={handleCreatePost} className="space-y-3">
                  <div className="flex gap-3 items-start">
                    {effectiveSelectedStar && (
                      <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-[#0D0D12]/10">
                        <AvatarVisual
                          profile={effectiveSelectedStar.profile}
                          size="xs"
                          framing="portrait"
                        />
                      </div>
                    )}

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold opacity-65">Post as</span>
                        <select
                          value={effectiveSelectedStar?.id || ''}
                          onChange={(e) => setSelectedStarIdForPost(e.target.value)}
                          className="text-xs font-bold px-2.5 py-1.5 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white dark:bg-[#0B0912] outline-none max-w-full sm:max-w-[230px]"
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
                        className="w-full p-3 rounded-2xl border border-[#0D0D12]/15 dark:border-white/15 bg-white/85 dark:bg-[#0B0912] text-sm outline-none resize-none focus:border-[#FF00FF]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-medium opacity-65">
                      {firebaseUser
                        ? 'Publishes live to all players'
                        : 'Sign in with Google for cloud feed'}
                    </span>

                    <button
                      type="submit"
                      disabled={!composeText.trim() || isPosting}
                      className="min-h-[42px] px-5 py-2 rounded-2xl font-bebas text-xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#FF8000] transition-colors disabled:opacity-40 whitespace-nowrap cn-press ml-auto"
                    >
                      {isPosting ? 'Broadcasting...' : 'Broadcast Post'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Live Community & Showcase Broadcast Posts (For You Tab) */}
          {activeTab === 'forYou' && (
            <div className="px-3.5 sm:px-5 pb-5 space-y-4">
              {cloudPosts.map((post) => {
                const star =
                  mergedRoster.find((s) => s.id === post.starId) || mergedRoster[0];
                if (!star) return null;
                const localState = engagedLocalIds[post.id] || {};

                return (
                  <article
                    key={post.id}
                    className="p-4 sm:p-5 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow-sm space-y-3"
                  >
                    <div className="flex gap-3 sm:gap-4 items-start">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-[#0D0D12]/10">
                        <AvatarVisual profile={star.profile} size="xs" framing="portrait" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-bebas text-2xl leading-none">
                            {post.starName || star.profile.name}
                          </span>
                          <span className="opacity-60 font-mono truncate">
                            by {post.authorName}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="text-[#008020] dark:text-[#2EE652] font-bold">
                            Live Network Post
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">{post.text}</p>

                        <div className="p-3 rounded-2xl bg-zinc-50/90 dark:bg-[#0B0912]/70 text-xs font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <span className="italic truncate">
                            "{star.profile.contract.catchphrase}"
                          </span>
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl font-bebas text-lg bg-[#0068D6] text-white border border-[#0068D6] hover:bg-[#00E038] hover:text-[#0D0D12] hover:border-[#0D0D12]/20 transition-colors flex items-center justify-center gap-1 shrink-0 whitespace-nowrap cn-press"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Launch Studio</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-bold opacity-75 pt-1 tabular-nums">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="min-h-[36px] flex items-center gap-1.5 hover:text-[#005CC4] dark:hover:text-[#4DA6FF] transition-colors"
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
                            className={`min-h-[36px] flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                              localState.reposted
                                ? 'text-[#008020] dark:text-[#2EE652]'
                                : 'hover:text-[#008020] dark:hover:text-[#2EE652]'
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
                            className={`min-h-[36px] flex items-center gap-1.5 transition-colors disabled:opacity-60 ${
                              localState.liked
                                ? 'text-[#B800B8] dark:text-[#FF5CFF]'
                                : 'hover:text-[#B800B8] dark:hover:text-[#FF5CFF]'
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
                    className="p-4 sm:p-5 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow-sm space-y-3"
                  >
                    <div className="flex gap-3 sm:gap-4 items-start">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 border border-[#0D0D12]/10">
                        <AvatarVisual profile={star.profile} size="xs" framing="portrait" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="font-bebas text-2xl leading-none">
                            {star.profile.name}
                          </span>
                          <span className="opacity-60 font-mono truncate">
                            @{star.profile.name.toLowerCase().replace(/\s+/g, '_')}
                          </span>
                          <span aria-hidden="true" className="opacity-40">
                            ·
                          </span>
                          <span className="opacity-60">{post.timestamp}</span>
                          <span aria-hidden="true" className="opacity-40 hidden sm:inline">
                            ·
                          </span>
                          <span className="text-[#B800B8] dark:text-[#FF5CFF] font-bold hidden sm:inline">
                            75% ZEPETO × 25% CN
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">{post.text}</p>

                        <div className="p-3 rounded-2xl bg-zinc-50/90 dark:bg-[#0B0912]/70 text-xs font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <span className="italic truncate">
                            "{star.profile.contract.catchphrase}"
                          </span>
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-xl font-bebas text-lg bg-[#0068D6] text-white border border-[#0068D6] hover:bg-[#00E038] hover:text-[#0D0D12] hover:border-[#0D0D12]/20 transition-colors flex items-center justify-center gap-1 shrink-0 whitespace-nowrap cn-press"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Launch Studio</span>
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs font-bold opacity-75 pt-1 tabular-nums">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="min-h-[36px] flex items-center gap-1.5 hover:text-[#005CC4] dark:hover:text-[#4DA6FF] transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>{post.replies}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleRepostSamplePost(post.id)}
                            className={`min-h-[36px] flex items-center gap-1.5 transition-colors ${
                              post.reposted
                                ? 'text-[#008020] dark:text-[#2EE652]'
                                : 'hover:text-[#008020] dark:hover:text-[#2EE652]'
                            }`}
                          >
                            <Repeat className="w-4 h-4" />
                            <span>{post.reposts}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleLikeSamplePost(post.id)}
                            className={`min-h-[36px] flex items-center gap-1.5 transition-colors ${
                              post.liked
                                ? 'text-[#B800B8] dark:text-[#FF5CFF]'
                                : 'hover:text-[#B800B8] dark:hover:text-[#FF5CFF]'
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

          {/* Unlimited Isometric Places Tab Gallery */}
          {activeTab === 'places' && (
            <div className="p-3.5 sm:p-5 space-y-4">
              <div className="rounded-3xl overflow-hidden border border-[#0D0D12]/12 dark:border-white/15 zepeto-card cn-shadow-sm">
                <FourColorBar heightClass="h-2" />
                <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bebas text-3xl leading-none">
                      Isometric Worlds &amp; Places ({allPlaces.length})
                    </h2>
                    <p className="text-xs opacity-70 mt-1">
                      Build unlimited custom worlds with full-spectrum colors, props, weather, and tile patterns.
                    </p>
                  </div>
                  {onOpenNewPlaceCreator && (
                    <button
                      type="button"
                      onClick={onOpenNewPlaceCreator}
                      className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#00E038] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-xl hover:bg-[#FF00FF] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <PlusCircle className="w-4 h-4 shrink-0" />
                      <span>Create Place</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allPlaces.map((place) => {
                  const isOwnCloudPlace = Boolean(
                    firebaseUser && place.creatorUid && place.creatorUid === firebaseUser.uid
                  );
                  const canDeletePlace = Boolean(
                    place.isCustom && (isOwnCloudPlace || !place.creatorUid) && onDeletePlace
                  );
                  return (
                    <div
                      key={place.id}
                      className="rounded-3xl border border-[#0D0D12]/12 dark:border-white/15 zepeto-card overflow-hidden flex flex-col cn-shadow-sm"
                    >
                      <div className="h-44 w-full">
                        <IsometricPlaceCanvas data={place.data} compact />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-65 flex flex-wrap items-center gap-1.5">
                            <span>{place.isCustom ? 'Custom Iso' : 'Official'}</span>
                            <span>·</span>
                            <span>{place.data.gridSize}×{place.data.gridSize}</span>
                            <span>·</span>
                            <span>{place.data.items.length} pcs</span>
                          </div>
                          <h3 className="font-brand text-xl leading-tight truncate">
                            {place.name}
                          </h3>
                          <p className="text-xs opacity-75 line-clamp-2">{place.description}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0D0D12]/10 dark:border-white/10">
                          <button
                            type="button"
                            onClick={() => {
                              if (!effectiveSelectedStar) return;
                              if (onPlayStarInPlace) {
                                onPlayStarInPlace(effectiveSelectedStar, place.id);
                              } else {
                                onPlayStarInStudio(effectiveSelectedStar);
                              }
                            }}
                            className="min-h-[38px] px-3.5 rounded-xl bg-[#FF00FF] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-lg flex items-center gap-1 hover:bg-[#00E038] cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Play Live</span>
                          </button>

                          {onEditPlace && (
                            <button
                              type="button"
                              onClick={() => onEditPlace(place)}
                              className="min-h-[38px] px-3 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 text-xs font-bold flex items-center gap-1 hover:border-[#0080FF] cursor-pointer whitespace-nowrap"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>{isOwnCloudPlace || (place.isCustom && !place.creatorUid) ? 'Edit' : 'Remix'}</span>
                            </button>
                          )}

                          {canDeletePlace &&
                            (confirmDeletePlaceId === place.id ? (
                              <div className="flex items-center gap-1 ml-auto">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await onDeletePlace?.(place);
                                    setConfirmDeletePlaceId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#FF8000] text-[#0D0D12] text-xs font-bold cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeletePlaceId(null)}
                                  className="px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePlaceId(place.id)}
                                className="ml-auto p-2 rounded-xl border border-[#FF8000]/50 text-[#C25600] dark:text-[#FF9E3D] hover:bg-[#FF8000] hover:text-[#0D0D12] cursor-pointer"
                                aria-label={`Delete ${place.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Featured Network Roster Section Header + Ownership & Era Filters */}
          {activeTab !== 'places' && (
          <>
          <div className="mx-3.5 sm:mx-5 mb-4 rounded-3xl overflow-hidden border border-[#0D0D12]/12 dark:border-white/15 zepeto-card cn-shadow-sm">
            <FourColorBar heightClass="h-2" />
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FF8000] text-[#0D0D12] border border-[#0D0D12]/20 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="font-bebas text-2xl sm:text-3xl tracking-wide truncate">
                  Network Cast ({filteredRoster.length})
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenNewStarCustomizer}
                className="min-h-[40px] text-base font-bebas tracking-wide bg-[#FF00FF] text-[#0D0D12] px-4 py-1.5 rounded-2xl border border-[#0D0D12]/20 hover:bg-[#00E038] transition-colors whitespace-nowrap shrink-0 cn-press"
              >
                + Add Star
              </button>
            </div>

            {/* Ownership & Era Filters */}
            <div className="px-4 pb-3.5 space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'All Cast' },
                  { id: 'mine', label: 'My Stars' },
                  { id: 'community', label: 'Community Stars' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setOwnershipFilter(tab.id as OwnershipFilter)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                      ownershipFilter === tab.id
                        ? 'bg-[#0068D6] text-white border-[#0068D6]'
                        : 'bg-zinc-100/90 dark:bg-[#0B0912]/80 border-[#0D0D12]/12 dark:border-white/15 hover:border-[#0080FF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'All Eras' },
                  { id: 'hybrid', label: 'ZEPETO Runway' },
                  { id: '90s', label: '90s Toons' },
                  { id: '00s', label: '2000s Action' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setEraFilter(f.id as EraFilter)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                      eraFilter === f.id
                        ? 'bg-[#FF8000] text-[#0D0D12] border-[#0D0D12]/25'
                        : 'bg-zinc-50 dark:bg-[#0B0912]/60 border-[#0D0D12]/12 dark:border-white/15 hover:border-[#FF8000]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="px-3.5 sm:px-5 space-y-4 flex-1">
            {filteredRoster.length === 0 ? (
              <div className="p-10 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 text-center space-y-3">
                <p className="font-bebas text-3xl">No stars match current filters</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setEraFilter('all');
                    setOwnershipFilter('all');
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-2xl border border-[#0068D6] bg-[#0068D6] text-white font-bebas text-xl"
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
                    className="p-4 sm:p-5 rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 cn-shadow-sm transition-all"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-center">
                      {/* Full Human-Proportioned ZEPETO Character Frame */}
                      <div className="w-36 sm:w-40 h-52 sm:h-56 shrink-0">
                        <AvatarVisual
                          profile={star.profile}
                          size="full"
                          framing="full"
                          className="rounded-2xl"
                        />
                      </div>

                      <div className="flex-1 space-y-2.5 text-center sm:text-left min-w-0 w-full">
                        <div>
                          <div className="text-[11px] font-mono text-[#B800B8] dark:text-[#FF5CFF] font-bold flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-0.5">
                            <span>{star.profile.stageTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span>Level {star.level}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {isOwnCloudStar
                                ? `Your Star (${star.isPublic !== false ? 'Public' : 'Private'})`
                                : star.creatorName
                                ? `By ${star.creatorName}`
                                : 'Official Showcase'}
                            </span>
                            {typeof star.playCount === 'number' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-[#005CC4] dark:text-[#4DA6FF]">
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
                          <h3 className="font-bebas text-4xl sm:text-5xl leading-none mt-1 truncate">
                            {star.profile.name}
                          </h3>
                          <p className="text-xs sm:text-sm opacity-75 line-clamp-2 mt-1">
                            {star.profile.bio}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-xs font-medium opacity-80">
                          <span>{star.profile.appearance.gender}</span>
                          {star.profile.appearance.raceEthnicity && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate max-w-[200px]">
                                {star.profile.appearance.raceEthnicity}
                              </span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>
                            {parseHeightCm(
                              star.profile.appearance.height,
                              star.profile.appearance.heightCm
                            )}{' '}
                            cm
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{star.profile.outfit.outfit}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-bold text-[#008020] dark:text-[#2EE652] tabular-nums">
                            ${star.earnings.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1.5">
                          <button
                            type="button"
                            onClick={() => onPlayStarInStudio(star)}
                            className="min-h-[44px] px-5 py-2 rounded-2xl font-bebas text-2xl border border-[#0D0D12]/20 bg-[#FF00FF] text-[#0D0D12] hover:bg-[#00E038] transition-colors flex items-center gap-1.5 whitespace-nowrap cn-press"
                          >
                            <Play className="w-4 h-4 fill-current" />
                            <span>Live Studio</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditStar(star)}
                            className="min-h-[44px] px-4 py-2 rounded-2xl font-bebas text-xl border border-[#0D0D12]/15 dark:border-white/20 bg-white/90 dark:bg-[#0B0912] hover:bg-[#0068D6] hover:text-white hover:border-[#0068D6] transition-colors flex items-center gap-1.5 whitespace-nowrap cn-press"
                          >
                            {canDirectEdit ? (
                              <>
                                <Edit3 className="w-4 h-4" />
                                <span>Customize</span>
                              </>
                            ) : (
                              <>
                                <CopyPlus className="w-4 h-4" />
                                <span>Remix</span>
                              </>
                            )}
                          </button>

                          {canDelete &&
                            (confirmDeleteId === star.id ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteClick(star)}
                                  className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FF8000] text-[#0D0D12] border border-[#0D0D12]/20 font-bebas text-lg"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[44px] px-3.5 py-2 rounded-2xl border border-current font-bebas text-lg"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(star.id)}
                                className="min-h-[44px] min-w-[44px] p-2.5 rounded-2xl border border-[#FF8000]/60 text-[#C25600] dark:text-[#FF9E3D] hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors flex items-center justify-center"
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
          </>
          )}
        </main>

        {/* ================= RIGHT SIDEBAR (DESKTOP lg+) ================= */}
        <aside className="hidden lg:block lg:col-span-3 p-5 space-y-5 sticky top-1.5 h-[calc(100vh-6px)] overflow-y-auto select-none">
          {/* Search Box */}
          <div className="px-3.5 py-2.5 rounded-2xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 flex items-center gap-2.5 min-h-[46px]">
            <Search className="w-4 h-4 opacity-50 shrink-0" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stars, outfits, phenotypes..."
              className="bg-transparent text-sm outline-none w-full"
            />
          </div>

          {/* Studio Rewards Card */}
          <div className="rounded-3xl border border-[#0D0D12]/15 bg-[#0068D6] text-white overflow-hidden cn-shadow-sm">
            <FourColorBar heightClass="h-2" />
            <div className="p-5 space-y-3">
              <h3 className="font-bebas text-3xl leading-none">Prime-Time Perks</h3>
              <p className="text-xs font-medium leading-relaxed text-white/95">
                Stream live at mytvstar.id to earn $5.00 every 10 minutes. Customize 35 outfits
                and full metric body &amp; facial proportions.
              </p>
              <button
                type="button"
                onClick={() => onNavigateView('donation')}
                className="w-full min-h-[44px] py-2.5 rounded-2xl font-bebas text-xl border border-[#0D0D12]/20 bg-[#00E038] text-[#0D0D12] hover:bg-[#FF8000] transition-colors cn-press"
              >
                Network Support
              </button>
            </div>
          </div>

          {/* Trending Channels */}
          <div className="rounded-3xl zepeto-card border border-[#0D0D12]/12 dark:border-white/15 p-4 space-y-3 cn-shadow-sm">
            <h3 className="font-bebas text-3xl border-b border-[#0D0D12]/10 dark:border-white/15 pb-2 flex items-center justify-between">
              <span>Studio Channels</span>
              <Flame className="w-5 h-5 text-[#FF8000]" />
            </h3>

            <div className="space-y-1 text-xs">
              {trendingChannels.map((item) => (
                <button
                  key={item.tag}
                  type="button"
                  onClick={() => {
                    setSearchQuery(item.tag);
                    setActiveTab('roster');
                  }}
                  className="w-full text-left p-2.5 rounded-2xl hover:bg-white dark:hover:bg-white/5 transition-colors"
                >
                  <span className="opacity-55 text-[10px] block">{item.cat}</span>
                  <span className="font-bold block text-sm">#{item.tag.replace(/\s+/g, '')}</span>
                  <span className="opacity-60 text-[11px]">{item.count}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] font-mono opacity-60 px-1">
            mytvstar.id · Sister game of My Party World
          </p>
        </aside>
      </div>

      {/* ================= MOBILE BOTTOM NAVIGATION (<768px) ================= */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 zepeto-glass bg-white/95 dark:bg-[#0B0912]/95 flex flex-col"
      >
        <FourColorBar heightClass="h-1.5" />
        <div className="h-14 px-2 grid grid-cols-5 items-center">
        <button
          type="button"
          onClick={() => onNavigateView('home')}
          className="h-12 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold opacity-75 hover:opacity-100"
        >
          <Sparkles className="w-4 h-4 text-[#B800B8] dark:text-[#FF5CFF]" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('forYou');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'forYou'
              ? 'text-[#B800B8] dark:text-[#FF5CFF]'
              : 'opacity-70'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Feed</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewStarCustomizer}
          className="h-11 mx-1 rounded-2xl bg-[#FF00FF] text-[#0D0D12] border border-[#0D0D12]/20 flex flex-col items-center justify-center gap-0.5 text-[10px] font-black cn-shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('roster');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`h-12 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
            activeTab === 'roster'
              ? 'text-[#005CC4] dark:text-[#4DA6FF]'
              : 'opacity-70'
          }`}
        >
          <Tv className="w-4 h-4" />
          <span>Cast</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('donation')}
          className="h-12 flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold opacity-75 hover:opacity-100"
        >
          <DollarSign className="w-4 h-4 text-[#008020] dark:text-[#2EE652]" />
          <span>Support</span>
        </button>
        </div>
      </nav>
    </div>
  );
};
