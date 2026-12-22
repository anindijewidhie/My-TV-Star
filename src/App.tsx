import React, { useState, useEffect, useMemo } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  View,
  GameState,
  CharacterProfile,
  StarProfile,
  BroadcastPostRecord,
  CustomPlaceRecord,
} from './types';
import { getRandomStarFallback } from './services/aiService';
import { PROPRIETARY_AVATAR_STYLE } from './data/characterOptions';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  createBroadcastPost,
  createSharedStar,
  deleteSharedStar,
  engageBroadcastPost,
  ensureUserProfile,
  recordPublicStarPlay,
  subscribePublicBroadcastPosts,
  subscribePublicSharedStars,
  subscribeUserStars,
  updateOwnSharedStar,
  updateUserProducerState,
} from './services/sharedCharactersService';
import {
  createSharedPlace,
  deleteSharedPlace,
  recordPublicPlaceVisit,
  subscribePublicSharedPlaces,
  subscribeUserPlaces,
  updateOwnSharedPlace,
} from './services/sharedPlacesService';
import {
  WORLD_PLACES,
  WorldPlace,
  createBlankCustomPlace,
  customPlaceRecordToWorldPlace,
} from './data/worldPlaces';
import { Navbar } from './components/Navbar';
import { Ticker } from './components/Ticker';
import { CharacterCustomizer } from './components/CharacterCustomizer';
import { PlaceCreatorView } from './components/PlaceCreatorView';
import { StudioView } from './components/StudioView';
import { DonationView } from './components/DonationView';
import { XHomeLanding, WorldEraFilter } from './components/XHomeLanding';
import { XFeedView } from './components/XFeedView';
import { TvLogo } from './components/TvLogo';
import { FourColorBar } from './components/FourColorBar';
import { CheckCircle2, LogIn, ArrowLeft } from 'lucide-react';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [previousView, setPreviousView] = useState<View>('home');
  const [worldEraFilter, setWorldEraFilter] = useState<WorldEraFilter>('all');
  const [rosterMountKey, setRosterMountKey] = useState(0);

  const navigateTo = (nextView: View) => {
    setPreviousView((prev) => (currentView !== nextView ? currentView : prev));
    setCurrentView(nextView);
  };

  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem('myTVStar_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.roster && parsed.roster.length > 0) {
          const starterIds = new Set(['star-1', 'star-2', 'star-3', 'star-4', 'star-5', 'star-6', 'star-7']);
          return {
            ...parsed,
            roster: parsed.roster.map((star: CharacterProfile) => ({
              ...star,
              isStarter: star.isStarter ?? starterIds.has(star.id),
              profile: {
                ...star.profile,
                appearance: {
                  ...star.profile.appearance,
                  avatarStyle: PROPRIETARY_AVATAR_STYLE,
                },
              },
            })),
          };
        }
      } catch (e) {
        console.error("Error parsing saved state:", e);
      }
    }

    // Default initial roster showcasing diverse genders, races, body shapes, sizes, types & Cartoon Network styles
    const star1: CharacterProfile = {
      id: 'star-1',
      profile: {
        name: 'Johnny Bravo',
        stageTitle: 'The Bravo Icon',
        bio: 'The legendary smooth-talking, hair-combing superstar of Prime Time Cartoon Network.',
        appearance: {
          gender: 'Male',
          raceEthnicity: 'Nordid',
          bodyShape: 'Inverted Triangle / V-Taper',
          bodySize: 'Broad / XXL',
          bodyType: 'Muscular / Bodybuilder',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Johnny Bravo Hyper-Chiseled Jaw',
          hairStyle: 'Johnny Bravo Towering Pompadour',
          hairLengthCm: 16,
          hairColor: 'Johnny Golden Blonde',
          skinTone: 'Townsville Peach',
          skinToneCode: '02 - 05',
          skinUndertone: 'Warm',
          eyeShape: 'Narrow / Cool Squint',
          eyelidType: 'Single Eyelid',
          eyeColor: 'Johnny Black Shades Dots',
          noseShape: 'Sharp Angular Toon',
          mouthShape: 'Bold Johnny Bravo Line',
          expression: 'Johnny Bravo Cool Smirk',
          facialHair: 'Johnny Bravo Stubble',
          makeupFacialHair: 'Natural Clean Look',
          heightCm: 190,
          height: '190 cm'
        },
        outfit: {
          outfit: 'Fitted Black Tee & Straight Denim',
          outfitColor: 'Johnny Black & Blue',
          eyewear: 'Johnny Bravo Cool Sunglasses',
          headwear: 'None',
          backdropStyle: 'Hollywood Red Carpet',
          backdropColor: '#00B8FF',
          backdropSecondaryColor: '#FF1E8A',
          prop: 'Golden Microphone',
          badge: 'Cartoon Network Legend'
        },
        skills: {
          charisma: 98,
          humor: 92,
          dramatics: 75,
          intelligence: 60,
          musicality: 80,
          stunts: 90
        },
        contract: {
          preferredGenre: 'Johnny Bravo Romance Hotline',
          personalityTrait: 'Egotistical Charm (Johnny)',
          catchphrase: 'Ooh Mama! Check out the hair!',
          signatureMove: 'The Johnny Bravo Flex & Hair Comb',
          voiceTone: 'Deep Johnny Bravo Baritone',
          fanbaseDemographic: '90s Cartoon Network Kids',
          perks: ['Custom Luxury Dressing Trailer', 'Personal Stylist & Makeup Crew'],
          baseSalaryRate: 2.2,
          stamina: 100,
          morale: 100
        }
      },
      level: 5,
      earnings: 1500.00,
      totalBroadcastMinutes: 300,
      showsHostedCount: 30,
      createdAt: Date.now() - 1000000,
      isStarter: true
    };

    const star2: CharacterProfile = {
      id: 'star-2',
      profile: {
        name: 'Blossom Townsville',
        stageTitle: 'Leader of Townsville',
        bio: 'The fearless leader made of sugar, spice, and everything nice, plus Chemical X!',
        appearance: {
          gender: 'Female',
          raceEthnicity: 'Alpinid',
          bodyShape: 'Rectangle / Athletic Straight',
          bodySize: 'Petite / XS',
          bodyType: 'Mesomorph (Athletic & Toned)',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Round (Full Cheeks)',
          hairStyle: 'Blossom Long Flame Red Ponytail',
          hairLengthCm: 52,
          hairColor: 'Blossom Crimson Red',
          skinTone: 'Townsville Peach',
          skinToneCode: '02 - 05',
          skinUndertone: 'Neutral Cool',
          eyeShape: 'Wide-Set Round',
          eyelidType: 'Double Eyelid',
          eyeColor: 'Powerpuff Giant Pink Eyes',
          noseShape: 'Button / Petite',
          mouthShape: 'Cupid\'s Bow / Heart Lips',
          expression: 'Powerpuff Heroic Glare',
          facialHair: 'Clean-Shaven / None',
          makeupFacialHair: 'Townsville Hero Rosy Blush',
          makeupColor: '#FF5C8D',
          makeupSecondaryColor: '#FF1E8A',
          heightCm: 158,
          height: '158 cm'
        },
        outfit: {
          outfit: 'Pleated Mini Skirt & Preppy Knit Vest',
          outfitColor: 'Townsville Blossom Pink',
          eyewear: 'None',
          headwear: 'Blossom Giant Red Hair Bow',
          backdropStyle: 'Powerpuff Heart & Sparkles',
          backdropColor: '#FF1E8A',
          backdropSecondaryColor: '#FFD400',
          prop: 'Chemical X Flask',
          badge: 'Townsville City Savior'
        },
        skills: {
          charisma: 95,
          humor: 82,
          dramatics: 88,
          intelligence: 98,
          musicality: 75,
          stunts: 96
        },
        contract: {
          preferredGenre: 'City of Townsville Crime Fighters',
          personalityTrait: 'Fearless Leader (Blossom)',
          catchphrase: 'And so the day is saved!',
          signatureMove: 'The Powerpuff Laser Eye Blast',
          voiceTone: 'High-Pitched Cartoon Energy',
          fanbaseDemographic: 'Townsville Citizens',
          perks: ['Unlimited Chemical X Supply', 'Treehouse Command Center'],
          baseSalaryRate: 2.5,
          stamina: 100,
          morale: 100
        }
      },
      level: 6,
      earnings: 1850.00,
      totalBroadcastMinutes: 360,
      showsHostedCount: 36,
      createdAt: Date.now() - 500000,
      isStarter: true
    };

    const star3: CharacterProfile = {
      id: 'star-3',
      profile: {
        name: 'Dexter Genius',
        stageTitle: 'Master of the Lab',
        bio: 'The boy genius creator of secret laboratories, supercomputers, and high-tech gadgets.',
        appearance: {
          gender: 'Male',
          raceEthnicity: 'EastEuropid',
          bodyShape: 'Round / Apple',
          bodySize: 'Micro Petite / XXS',
          bodyType: 'Petite / Compact',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Square (Strong Chiseled Jaw)',
          hairStyle: 'Dexter Flame Red Spikes',
          hairLengthCm: 14,
          hairColor: 'Dexter Fire Red',
          skinTone: 'Porcelain Ivory',
          skinToneCode: '01 - 00',
          skinUndertone: 'Cool',
          eyeShape: 'Wide-Set Round',
          eyelidType: 'Double Eyelid',
          eyeColor: 'Obsidian Black',
          noseShape: 'Sharp Angular Toon',
          mouthShape: 'Balanced Medium Lips',
          expression: 'Dexter Evil Genius Grin',
          facialHair: 'Clean-Shaven / None',
          makeupFacialHair: 'Dexter Lab Goggles Tan',
          heightCm: 130,
          height: '130 cm'
        },
        outfit: {
          outfit: 'Research Lab Coat & Dress Slacks',
          outfitColor: 'Dexter Lab White & Violet',
          eyewear: 'Dexter Thick Lab Glasses',
          headwear: 'None',
          backdropStyle: 'Dexter Secret Laboratory',
          backdropColor: '#4C1D95',
          backdropSecondaryColor: '#00B8FF',
          prop: 'Golden Lab Beaker',
          badge: 'Genius Lab Inventor'
        },
        skills: {
          charisma: 88,
          humor: 85,
          dramatics: 90,
          intelligence: 100,
          musicality: 70,
          stunts: 60
        },
        contract: {
          preferredGenre: 'Dexter Genius Lab Inventions',
          personalityTrait: 'Evil Genius (Dexter)',
          catchphrase: 'Dee Dee! Get out of my laboratory!',
          signatureMove: 'The Dexter Dramatic Lab Laugh',
          voiceTone: 'High-Pitched Cartoon Energy',
          fanbaseDemographic: 'Saturday Morning Toon Lovers',
          perks: ['Private Lab & Supercomputer', 'Gold Room Gourmet Catering'],
          baseSalaryRate: 2.3,
          stamina: 100,
          morale: 100
        }
      },
      level: 4,
      earnings: 1100.00,
      totalBroadcastMinutes: 200,
      showsHostedCount: 20,
      createdAt: Date.now() - 200000,
      isStarter: true
    };

    const star4: CharacterProfile = {
      id: 'star-4',
      profile: {
        name: 'Maya Washington',
        stageTitle: 'Townsville Prime Diva',
        bio: 'Runway powerhouse and charismatic late-night host bringing bold fashion and unstoppable confidence to every live broadcast.',
        appearance: {
          gender: 'Female',
          raceEthnicity: 'Congolid',
          bodyShape: 'Hourglass',
          bodySize: 'Curvy / L',
          bodyType: 'Endomorph (Soft & Full-Figured)',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Heart (Wide Forehead & Pointed Chin)',
          hairStyle: 'Box Braids Cascade',
          hairLengthCm: 65,
          hairColor: 'Buttercup Midnight Black',
          skinTone: 'Rich Chestnut',
          skinToneCode: '12 - 55',
          skinUndertone: 'Warm',
          eyeShape: 'Upturned / Cat-Eye',
          eyelidType: 'Double Eyelid',
          eyeColor: 'Warm Amber Gold',
          noseShape: 'Broad / Wide Nostril',
          mouthShape: 'Full Plump Lips',
          expression: 'Confident Host Smile',
          facialHair: 'Clean-Shaven / None',
          makeupFacialHair: 'Hollywood Red / Bold Lip',
          makeupColor: '#FFD400',
          makeupSecondaryColor: '#D50032',
          heightCm: 180,
          height: '180 cm'
        },
        outfit: {
          outfit: 'Haute Couture Satin Evening Gown',
          outfitColor: 'Royal Gold',
          eyewear: 'None',
          headwear: 'Diamond Crown',
          backdropStyle: 'Prime-Time TV Studio Set',
          backdropColor: '#7C3AED',
          backdropSecondaryColor: '#FFD400',
          prop: 'Golden Microphone',
          badge: 'Prime Time Star'
        },
        skills: {
          charisma: 97,
          humor: 89,
          dramatics: 94,
          intelligence: 91,
          musicality: 95,
          stunts: 78
        },
        contract: {
          preferredGenre: 'Late Night Talk Show',
          personalityTrait: 'Camera Magnet',
          catchphrase: 'Stay tuned, stay fabulous!',
          signatureMove: 'The Victory Spin',
          voiceTone: 'Silky Smooth Velvet',
          fanbaseDemographic: 'Prime Time Families',
          perks: ['Personal Stylist & Makeup Crew', '5% Prime Time Royalty Bonus'],
          baseSalaryRate: 2.4,
          stamina: 100,
          morale: 100
        }
      },
      level: 5,
      earnings: 1420.00,
      totalBroadcastMinutes: 280,
      showsHostedCount: 28,
      createdAt: Date.now() - 150000,
      isStarter: true
    };

    const star5: CharacterProfile = {
      id: 'star-5',
      profile: {
        name: 'Sora Takahashi',
        stageTitle: 'Neon Cyber Idol',
        bio: 'Electric variety performer famed for razor-sharp choreography, dual-colored eyes, and viral Townsville livestreams.',
        appearance: {
          gender: 'Non-Binary',
          raceEthnicity: 'Sinid',
          bodyShape: 'Rectangle / Athletic Straight',
          bodySize: 'Slim / S',
          bodyType: 'Ectomorph (Lean & Long)',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Diamond (High Cheekbones)',
          hairStyle: 'K-Pop Two-Block Cut',
          hairLengthCm: 15,
          hairColor: 'Electric Cyan',
          skinTone: 'Porcelain Ivory',
          skinToneCode: '02 - 05',
          skinUndertone: 'Cool Olive',
          eyeShape: 'Monolid',
          eyelidType: 'Single Eyelid',
          eyeColor: 'Emerald Green',
          secondaryEyeColor: '#FF1E8A',
          noseShape: 'Straight / Grecian',
          mouthShape: 'Small Pouty Round',
          expression: 'Playful Wink',
          facialHair: 'Clean-Shaven / None',
          makeupFacialHair: 'Cyber Glow Neon Face Liners',
          makeupColor: '#00B8FF',
          makeupSecondaryColor: '#FF1E8A',
          heightCm: 170,
          height: '170 cm'
        },
        outfit: {
          outfit: 'K-Pop Stage Crop Jacket & Cargo Skirt',
          outfitColor: 'Cyber Teal',
          eyewear: 'None',
          headwear: 'Newsroom Headset',
          backdropStyle: 'Cyberpunk Neon Grid',
          backdropColor: '#0F172A',
          backdropSecondaryColor: '#00B8FF',
          prop: 'Crystal Emmy Trophy',
          badge: 'Titans Tower Hero'
        },
        skills: {
          charisma: 92,
          humor: 86,
          dramatics: 89,
          intelligence: 93,
          musicality: 99,
          stunts: 91
        },
        contract: {
          preferredGenre: 'Teen Titans Jump City Arena',
          personalityTrait: 'High Energy Hype Machine',
          catchphrase: 'Lock it in, prime time baby!',
          signatureMove: 'The Mic Drop',
          voiceTone: 'Energetic Hype Announcer',
          fanbaseDemographic: 'Gen Z Live Streamers',
          perks: ['Treehouse Command Center', 'Custom Luxury Dressing Trailer'],
          baseSalaryRate: 2.3,
          stamina: 100,
          morale: 100
        }
      },
      level: 4,
      earnings: 980.00,
      totalBroadcastMinutes: 190,
      showsHostedCount: 19,
      createdAt: Date.now() - 100000,
      isStarter: true
    };

    const star6: CharacterProfile = {
      id: 'star-6',
      profile: {
        name: 'Mateo Rivera',
        stageTitle: 'The Action Anchor',
        bio: 'Powerhouse stunt host and investigative anchor blending big-hearted comedy with fearless live action stunts.',
        appearance: {
          gender: 'Transgender Man',
          raceEthnicity: 'Centralid',
          bodyShape: 'Pear / Triangle',
          bodySize: 'Plus Size / XL',
          bodyType: 'Stocky / Powerlifter',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Square (Strong Chiseled Jaw)',
          hairStyle: 'Shoulder-Length Locs',
          hairLengthCm: 36,
          hairColor: 'Dark Espresso Brown',
          skinTone: 'Caramel Amber',
          skinToneCode: '07 - 30',
          skinUndertone: 'Warm Olive',
          eyeShape: 'Almond',
          eyelidType: 'Single Eyelid',
          eyeColor: 'Hazel Brown',
          noseShape: 'Aquiline / Roman Bridge',
          mouthShape: 'Wide Broad Smile',
          expression: 'Confident Host Smile',
          facialHair: 'Full Sculpted Beard',
          makeupFacialHair: 'Natural Clean Look',
          heightCm: 180,
          height: '180 cm'
        },
        outfit: {
          outfit: 'Biker Leather Jacket & Slim Jeans',
          outfitColor: 'Deep Crimson',
          eyewear: 'Designer Aviators',
          headwear: 'None',
          backdropStyle: 'Townsville City Skyline',
          backdropColor: '#0284C7',
          backdropSecondaryColor: '#FFD400',
          prop: 'Director Clapperboard',
          badge: 'Emmy Nominee'
        },
        skills: {
          charisma: 91,
          humor: 94,
          dramatics: 85,
          intelligence: 88,
          musicality: 76,
          stunts: 97
        },
        contract: {
          preferredGenre: 'Breaking News Daily',
          personalityTrait: 'Secret Operative (KND)',
          catchphrase: 'Stay tuned, stay fabulous!',
          signatureMove: 'The Wink & Finger Gun',
          voiceTone: 'Deep Johnny Bravo Baritone',
          fanbaseDemographic: '2000s Nostalgia Streamers',
          perks: ['Gold Room Gourmet Catering', '5% Prime Time Royalty Bonus'],
          baseSalaryRate: 2.2,
          stamina: 100,
          morale: 100
        }
      },
      level: 4,
      earnings: 1050.00,
      totalBroadcastMinutes: 210,
      showsHostedCount: 21,
      createdAt: Date.now() - 50000,
      isStarter: true
    };

    const star7: CharacterProfile = {
      id: 'star-7',
      profile: {
        name: 'Zuri Vance-Morales',
        stageTitle: 'Townsville Global Star',
        bio: 'Multiracial prime-time musical host blending Congolid, Centralid, and Mediterranid roots with powerhouse vocal range and infectious charisma.',
        appearance: {
          gender: 'Genderfluid',
          raceEthnicity: 'Mixed: Congolid (50%) + Centralid (25%) + Mediterranid (25%)',
          raceMix: [
            { phenotype: 'Congolid', percentage: 50 },
            { phenotype: 'Centralid', percentage: 25 },
            { phenotype: 'Mediterranid', percentage: 25 },
          ],
          bodyShape: 'Diamond',
          bodySize: 'Medium / M',
          bodyType: 'Slender / Dancer',
          avatarStyle: PROPRIETARY_AVATAR_STYLE,
          faceShape: 'Oval (Balanced)',
          hairStyle: 'Voluminous Curls',
          hairLengthCm: 48,
          hairColor: '#241813',
          skinTone: '#9C6847',
          skinToneCode: '09 - 40',
          skinUndertone: 'Neutral Olive',
          eyeShape: 'Almond',
          eyelidType: 'Double Eyelid',
          eyeColor: '#3E2517',
          noseShape: 'Upturned / Celestial',
          mouthShape: 'Full Plump Lips',
          expression: 'Playful Wink',
          facialHair: 'Clean-Shaven / None',
          makeupFacialHair: 'Freckles & Warm Glow',
          makeupColor: '#8D5524',
          makeupSecondaryColor: '#FF5C8D',
          heightCm: 170,
          height: '170 cm'
        },
        outfit: {
          outfit: 'Executive Broadcast Anchor Suit',
          outfitColor: '#FF1E8A',
          outfitAccentColor: '#FFD400',
          eyewear: 'None',
          headwear: 'None',
          backdropStyle: 'Retro 90s Memphis Geometry',
          backdropColor: '#EC4899',
          backdropSecondaryColor: '#2EE652',
          prop: 'Golden Microphone',
          badge: 'Golden Globe Winner'
        },
        skills: {
          charisma: 96,
          humor: 90,
          dramatics: 92,
          intelligence: 89,
          musicality: 98,
          stunts: 88
        },
        contract: {
          preferredGenre: 'Late Night Talk Show',
          personalityTrait: 'Camera Magnet',
          catchphrase: 'Stay tuned, stay fabulous!',
          signatureMove: 'The Victory Spin',
          voiceTone: 'Energetic Hype Announcer',
          fanbaseDemographic: 'Townsville Citizens',
          perks: ['Personal Stylist & Makeup Crew', '5% Prime Time Royalty Bonus'],
          baseSalaryRate: 2.4,
          stamina: 100,
          morale: 100
        }
      },
      level: 5,
      earnings: 1290.00,
      totalBroadcastMinutes: 250,
      showsHostedCount: 25,
      createdAt: Date.now() - 25000,
      isStarter: true
    };

    return {
      language: 'en',
      money: 150.00,
      roster: [star1, star2, star3, star4, star5, star6, star7],
      currentProducer: 'ID-' + Math.floor(Math.random() * 9000 + 1000),
      theme: 'light',
      parentalControlUnder18: true
    };
  });

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [publicCloudStars, setPublicCloudStars] = useState<CharacterProfile[]>([]);
  const [userCloudStars, setUserCloudStars] = useState<CharacterProfile[]>([]);
  const [publicCloudPlaces, setPublicCloudPlaces] = useState<CustomPlaceRecord[]>([]);
  const [userCloudPlaces, setUserCloudPlaces] = useState<CustomPlaceRecord[]>([]);
  const [cloudPosts, setCloudPosts] = useState<BroadcastPostRecord[]>([]);

  const [activeStar, setActiveStar] = useState<CharacterProfile | null>(null);
  const [activeWorldPlaceId, setActiveWorldPlaceId] = useState<string>('global-plaza');
  const [editingStar, setEditingStar] = useState<CharacterProfile | null>(null);
  const [isCreatingNewStar, setIsCreatingNewStar] = useState(false);
  const [isRemixingStar, setIsRemixingStar] = useState(false);
  const [remixSourceCreator, setRemixSourceCreator] = useState<string | undefined>(undefined);
  const [isSavingStar, setIsSavingStar] = useState(false);
  const [editingPlace, setEditingPlace] = useState<CustomPlaceRecord | null>(null);
  const [isCreatingNewPlace, setIsCreatingNewPlace] = useState(false);
  const [isSavingPlace, setIsSavingPlace] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [showPayoutToast, setShowPayoutToast] = useState(false);
  const [payoutMessage, setPayoutMessage] = useState('');

  // Firebase Auth listener + User Profile sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const userRecord = await ensureUserProfile(user, {
            producerHandle: gameState.currentProducer,
            money: gameState.money,
            theme: gameState.theme,
            parentalControlUnder18: gameState.parentalControlUnder18,
          });
          setGameState((prev) => ({
            ...prev,
            money: userRecord.money,
            theme: userRecord.theme,
            currentProducer: userRecord.producerHandle,
            parentalControlUnder18: userRecord.parentalControlUnder18,
          }));
        } catch (err) {
          console.error('Failed to sync user profile:', err);
        }
      } else {
        setUserCloudStars([]);
        setUserCloudPlaces([]);
      }
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Subscribe to all players' public shared characters, places, and public broadcast feed
  useEffect(() => {
    const unsubPublicStars = subscribePublicSharedStars(setPublicCloudStars);
    const unsubPublicPlaces = subscribePublicSharedPlaces(setPublicCloudPlaces);
    const unsubPublicPosts = subscribePublicBroadcastPosts(setCloudPosts);
    return () => {
      unsubPublicStars();
      unsubPublicPlaces();
      unsubPublicPosts();
    };
  }, []);

  // Subscribe to current user's own shared & private characters and places
  useEffect(() => {
    if (!firebaseUser) return;
    const unsubOwnStars = subscribeUserStars(firebaseUser.uid, setUserCloudStars);
    const unsubOwnPlaces = subscribeUserPlaces(firebaseUser.uid, setUserCloudPlaces);
    return () => {
      unsubOwnStars();
      unsubOwnPlaces();
    };
  }, [firebaseUser]);

  // Persist local preferences & sync <html> dark class
  useEffect(() => {
    localStorage.setItem('myTVStar_state', JSON.stringify(gameState));
    document.documentElement.classList.toggle('dark', gameState.theme === 'dark');
  }, [gameState]);

  // Always reset scroll position cleanly on every page replacement
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentView]);

  // Guard against empty editingStar / editingPlace / activeStar routes so users never get stuck
  useEffect(() => {
    if (currentView === 'customizer' && !editingStar) {
      setCurrentView('roster');
    } else if (currentView === 'placeCreator' && !editingPlace) {
      setCurrentView('roster');
    } else if (currentView === 'studio' && !activeStar) {
      setCurrentView('roster');
    }
  }, [currentView, editingStar, editingPlace, activeStar]);

  // Sync user settings/theme changes to Firestore when signed in
  useEffect(() => {
    if (!firebaseUser) return;
    const timer = window.setTimeout(() => {
      updateUserProducerState(firebaseUser.uid, {
        producerHandle: gameState.currentProducer,
        theme: gameState.theme,
        parentalControlUnder18: gameState.parentalControlUnder18,
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [firebaseUser, gameState.currentProducer, gameState.theme, gameState.parentalControlUnder18]);

  // Combined unlimited roster: User's cloud stars + Community shared stars + Starter showcase cast
  const mergedRoster = useMemo(() => {
    const map = new Map<string, CharacterProfile>();
    for (const s of userCloudStars) map.set(s.id, s);
    for (const s of publicCloudStars) {
      if (!map.has(s.id)) map.set(s.id, s);
    }
    for (const s of gameState.roster) {
      if (!map.has(s.id)) map.set(s.id, s);
    }
    return Array.from(map.values());
  }, [userCloudStars, publicCloudStars, gameState.roster]);

  // Combined unlimited places: User's cloud places + Public community places + Guest local places + 7 Starter worlds
  const mergedPlaces = useMemo<WorldPlace[]>(() => {
    const map = new Map<string, WorldPlace>();
    for (const p of userCloudPlaces) map.set(p.id, customPlaceRecordToWorldPlace(p));
    for (const p of publicCloudPlaces) {
      if (!map.has(p.id)) map.set(p.id, customPlaceRecordToWorldPlace(p));
    }
    for (const p of gameState.customPlaces || []) {
      if (!map.has(p.id)) map.set(p.id, customPlaceRecordToWorldPlace(p));
    }
    for (const w of WORLD_PLACES) {
      if (!map.has(w.id)) map.set(w.id, w);
    }
    return Array.from(map.values());
  }, [userCloudPlaces, publicCloudPlaces, gameState.customPlaces]);

  // Session reward payout timer (Every 600s = 10 mins = $5.00 * salary rate)
  useEffect(() => {
    let interval: number;
    if (currentView === 'studio' && activeStar) {
      interval = window.setInterval(() => {
        setSessionTime((prev) => {
          const next = prev + 1;
          if (next % 600 === 0) {
            const reward = Number((5.0 * (activeStar.profile.contract.baseSalaryRate || 1)).toFixed(2));
            setGameState((gs) => {
              const nextMoney = Number((gs.money + reward).toFixed(2));
              if (firebaseUser) {
                updateUserProducerState(firebaseUser.uid, { money: nextMoney }).catch(() => {});
              }
              return {
                ...gs,
                money: nextMoney,
                roster: gs.roster.map((star) =>
                  star.id === activeStar.id
                    ? {
                        ...star,
                        earnings: star.earnings + reward,
                        totalBroadcastMinutes: star.totalBroadcastMinutes + 10,
                      }
                    : star
                ),
              };
            });

            if (firebaseUser && activeStar.creatorUid && activeStar.isPublic !== false) {
              recordPublicStarPlay(activeStar, {
                deltaMinutes: 10,
                deltaEarnings: Math.min(500, reward),
              }).catch(() => {});
            }

            setPayoutMessage(`SESSION REWARD COLLECTED: $${reward.toFixed(2)}`);
            setShowPayoutToast(true);
            setTimeout(() => setShowPayoutToast(false), 4000);
          }
          return next;
        });
      }, 1000);
    } else {
      setSessionTime(0);
    }
    return () => clearInterval(interval);
  }, [currentView, activeStar, firebaseUser]);

  const isDark = gameState.theme === 'dark';
  const themeStyle = {
    bg: isDark ? 'bg-[#0B0912]' : 'bg-[#F8F7FA]',
    text: isDark ? 'text-[#F6F4FA]' : 'text-[#0D0D12]',
    border: isDark ? 'border-white/25' : 'border-[#0D0D12]',
    accent: isDark ? 'bg-[#FF00FF] text-[#0D0D12]' : 'bg-[#0D0D12] text-white',
  };

  const handleGoogleSignIn = async () => {
    await signInWithGoogle();
    localStorage.setItem('myTVStar_isLoggedIn', 'true');
  };

  // Launch Star Customizer workshop for a brand new star (unlimited characters!)
  const handleOpenNewStarCustomizer = () => {
    const randomStar = getRandomStarFallback();
    const newStarProfile: CharacterProfile = {
      id: `star-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      profile: randomStar,
      level: 1,
      earnings: 0,
      totalBroadcastMinutes: 0,
      showsHostedCount: 0,
      createdAt: Date.now(),
      isPublic: true,
    };
    setEditingStar(newStarProfile);
    setIsCreatingNewStar(true);
    setIsRemixingStar(false);
    setRemixSourceCreator(undefined);
    navigateTo('customizer');
  };

  // Launch Star Customizer for own character OR remix another player's / starter character
  const handleEditStar = (star: CharacterProfile) => {
    const isOwnCloudStar = Boolean(
      firebaseUser && star.creatorUid && star.creatorUid === firebaseUser.uid
    );
    const isOfflineCustomStar = !star.creatorUid && !star.isStarter;

    if (isOwnCloudStar || isOfflineCustomStar) {
      setEditingStar(star);
      setIsCreatingNewStar(false);
      setIsRemixingStar(false);
      setRemixSourceCreator(undefined);
    } else {
      // Remix community star or starter showcase star into a brand new editable copy!
      const clonedStar: CharacterProfile = {
        ...star,
        id: `star-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        creatorUid: undefined,
        creatorName: undefined,
        isStarter: false,
        isPublic: true,
        playCount: 0,
        level: 1,
        earnings: 0,
        totalBroadcastMinutes: 0,
        showsHostedCount: 0,
        createdAt: Date.now(),
        profile: {
          ...star.profile,
          name: `${star.profile.name} Remix`,
        },
      };
      setEditingStar(clonedStar);
      setIsCreatingNewStar(true);
      setIsRemixingStar(true);
      setRemixSourceCreator(star.creatorName || 'Official Showcase');
    }
    navigateTo('customizer');
  };

  // Save customized star to Firestore (for signed-in players) or local roster (when guest)
  const handleSaveCustomizedStar = async (
    updatedProfile: StarProfile,
    options?: { isPublic: boolean }
  ) => {
    if (!editingStar) return;
    const isPublic = options?.isPublic ?? editingStar.isPublic ?? true;
    setIsSavingStar(true);
    try {
      if (firebaseUser) {
        if (!isCreatingNewStar && editingStar.creatorUid === firebaseUser.uid) {
          await updateOwnSharedStar(
            editingStar.id,
            firebaseUser,
            { ...editingStar, profile: updatedProfile },
            isPublic
          );
        } else {
          await createSharedStar(firebaseUser, updatedProfile, isPublic);
        }
      } else {
        setGameState((prev) => {
          const exists = prev.roster.some((s) => s.id === editingStar.id);
          if (exists) {
            return {
              ...prev,
              roster: prev.roster.map((s) =>
                s.id === editingStar.id ? { ...s, isPublic, profile: updatedProfile } : s
              ),
            };
          }
          const newStar: CharacterProfile = {
            ...editingStar,
            isPublic,
            isStarter: false,
            profile: updatedProfile,
          };
          return {
            ...prev,
            roster: [newStar, ...prev.roster],
          };
        });
      }

      setEditingStar(null);
      setIsCreatingNewStar(false);
      setIsRemixingStar(false);
      setRemixSourceCreator(undefined);
      setCurrentView('roster');
    } finally {
      setIsSavingStar(false);
    }
  };

  // Open unlimited Isometric Place Creator for a brand new world
  const handleOpenNewPlaceCreator = () => {
    const customCount = mergedPlaces.filter((p) => p.isCustom).length;
    setEditingPlace(createBlankCustomPlace(customCount + 1));
    setIsCreatingNewPlace(true);
    navigateTo('placeCreator');
  };

  // Edit own custom place OR remix any starter/community place into a brand new editable world
  const handleEditPlace = (place: WorldPlace) => {
    const isOwnCloud = Boolean(
      firebaseUser && place.creatorUid && place.creatorUid === firebaseUser.uid
    );
    const isLocalCustom = Boolean(place.isCustom && !place.creatorUid);
    if (isOwnCloud || isLocalCustom) {
      setEditingPlace({
        id: place.id,
        creatorUid: place.creatorUid,
        creatorName: place.creatorName,
        isPublic: place.isPublic ?? true,
        isStarter: false,
        visitCount: place.visitCount ?? 0,
        createdAt: Date.now(),
        data: place.data,
      });
      setIsCreatingNewPlace(false);
    } else {
      const cloned = createBlankCustomPlace(mergedPlaces.length + 1);
      setEditingPlace({
        ...cloned,
        data: {
          ...place.data,
          name: `${place.shortName} Remix`,
          shortName: `${place.shortName}`.slice(0, 18),
          tags: [...(place.data.tags || [])],
          items: (place.data.items || []).map((it, idx) => ({
            ...it,
            id: `rmx-${Date.now()}-${idx}`,
          })),
        },
      });
      setIsCreatingNewPlace(true);
    }
    navigateTo('placeCreator');
  };

  const handleSavePlace = async (record: CustomPlaceRecord, playAfterSave = false) => {
    setIsSavingPlace(true);
    let savedId = record.id;
    try {
      if (firebaseUser) {
        if (!isCreatingNewPlace && record.creatorUid === firebaseUser.uid) {
          await updateOwnSharedPlace(
            record.id,
            firebaseUser,
            record.data,
            record.isPublic ?? true
          );
        } else {
          const created = await createSharedPlace(
            firebaseUser,
            record.data,
            record.isPublic ?? true
          );
          savedId = created.id;
        }
      } else {
        setGameState((prev) => {
          const existing = prev.customPlaces || [];
          const exists = existing.some((p) => p.id === record.id);
          const nextCustomPlaces = exists
            ? existing.map((p) => (p.id === record.id ? record : p))
            : [record, ...existing];
          return { ...prev, customPlaces: nextCustomPlaces };
        });
      }

      setEditingPlace(null);
      setIsCreatingNewPlace(false);

      if (playAfterSave) {
        const targetStar = activeStar || mergedRoster[0];
        setActiveWorldPlaceId(savedId);
        if (targetStar) {
          setActiveStar(targetStar);
          navigateTo('studio');
          return;
        }
      }
      setCurrentView(previousView === 'studio' ? 'studio' : previousView === 'home' ? 'home' : 'roster');
    } finally {
      setIsSavingPlace(false);
    }
  };

  const handleDeletePlace = async (place: WorldPlace) => {
    if (firebaseUser && place.creatorUid === firebaseUser.uid) {
      await deleteSharedPlace(place.id);
      return;
    }
    setGameState((prev) => ({
      ...prev,
      customPlaces: (prev.customPlaces || []).filter((p) => p.id !== place.id),
    }));
  };

  // Play ANY character (own or created by another player) live in StudioView at a specific world place
  const handlePlayStarInStudio = (star: CharacterProfile, placeId?: string) => {
    setActiveStar(star);
    if (placeId) {
      setActiveWorldPlaceId(placeId);
      const foundPlace = mergedPlaces.find((p) => p.id === placeId);
      if (firebaseUser && foundPlace?.creatorUid && foundPlace.isPublic !== false) {
        recordPublicPlaceVisit(foundPlace).catch(() => {});
      }
    }
    navigateTo('studio');
    if (firebaseUser && star.creatorUid && star.isPublic !== false) {
      recordPublicStarPlay(star, {
        incrementPlayCount: true,
        incrementShowsHosted: true,
      }).catch(() => {});
    }
  };

  const handleDeleteStar = async (star: CharacterProfile) => {
    if (firebaseUser && star.creatorUid === firebaseUser.uid) {
      await deleteSharedStar(star.id);
      return;
    }
    setGameState((prev) => ({
      ...prev,
      roster: prev.roster.filter((s) => s.id !== star.id),
    }));
  };

  // Update star in place during live stream or quick edits
  const handleUpdateCharacterInPlace = (updatedCharacter: CharacterProfile) => {
    if (firebaseUser && updatedCharacter.creatorUid === firebaseUser.uid) {
      updateOwnSharedStar(
        updatedCharacter.id,
        firebaseUser,
        updatedCharacter,
        updatedCharacter.isPublic ?? true
      ).catch(() => {});
    } else if (!updatedCharacter.creatorUid) {
      setGameState((prev) => ({
        ...prev,
        roster: prev.roster.map((s) => (s.id === updatedCharacter.id ? updatedCharacter : s)),
      }));
    }
    if (activeStar?.id === updatedCharacter.id) {
      setActiveStar(updatedCharacter);
    }
  };

  // Route 1: MMORPG Game Portal Homepage
  if (currentView === 'home') {
    return (
      <div key="view-home" className="page-transition">
        <XHomeLanding
          themeStyle={themeStyle}
          isDark={isDark}
          onToggleTheme={() =>
            setGameState((prev) => ({
              ...prev,
              theme: prev.theme === 'dark' ? 'light' : 'dark',
            }))
          }
          onEnterRoster={() => {
            localStorage.setItem('myTVStar_isLoggedIn', 'true');
            setWorldEraFilter('all');
            setRosterMountKey((k) => k + 1);
            navigateTo('roster');
          }}
          onOpenWorldFilter={(filter) => {
            localStorage.setItem('myTVStar_isLoggedIn', 'true');
            setWorldEraFilter(filter);
            setRosterMountKey((k) => k + 1);
            navigateTo('roster');
          }}
          onOpenNewStarCustomizer={handleOpenNewStarCustomizer}
          onOpenNewPlaceCreator={handleOpenNewPlaceCreator}
          onEditPlace={handleEditPlace}
          allPlaces={mergedPlaces}
          onLoginProducer={() => navigateTo('login')}
          onOpenSupport={() => navigateTo('donation')}
          onPlayStarInStudio={(star) => handlePlayStarInStudio(star)}
          onPlayStarInPlace={(star, placeId) => handlePlayStarInStudio(star, placeId)}
          gameState={{ ...gameState, roster: mergedRoster }}
        />
      </div>
    );
  }

  // Route 2: Character Customizer Workshop View
  if (currentView === 'customizer' && editingStar) {
    return (
      <div key="view-customizer" className={`min-h-screen page-transition ${themeStyle.bg}`}>
        <CharacterCustomizer
          initialProfile={editingStar.profile}
          onSave={handleSaveCustomizedStar}
          onCancel={() => {
            setEditingStar(null);
            setIsCreatingNewStar(false);
            setIsRemixingStar(false);
            setRemixSourceCreator(undefined);
            setCurrentView(previousView === 'home' ? 'home' : 'roster');
          }}
          isNewStar={isCreatingNewStar}
          isRemix={isRemixingStar}
          sourceCreatorName={remixSourceCreator}
          isPublicShare={editingStar.isPublic ?? true}
          isSignedIn={Boolean(firebaseUser)}
          isSaving={isSavingStar}
          onSignInGoogle={handleGoogleSignIn}
          themeStyle={themeStyle}
          parentalControlMode={gameState.parentalControlUnder18}
        />
      </div>
    );
  }

  // Route 2.5: Unlimited Isometric Place Creator Studio
  if (currentView === 'placeCreator' && editingPlace) {
    return (
      <div key="view-place-creator" className="page-transition">
        <PlaceCreatorView
          initialRecord={editingPlace}
          isEditingExisting={!isCreatingNewPlace}
          isSignedIn={Boolean(firebaseUser)}
          isSaving={isSavingPlace}
          previewStar={(activeStar || mergedRoster[0])?.profile || null}
          onSave={handleSavePlace}
          onCancel={() => {
            setEditingPlace(null);
            setIsCreatingNewPlace(false);
            setCurrentView(
              previousView === 'studio'
                ? 'studio'
                : previousView === 'home'
                ? 'home'
                : 'roster'
            );
          }}
        />
      </div>
    );
  }

  // Route 3: Live TV Studio View
  if (currentView === 'studio' && activeStar) {
    return (
      <div key="view-studio" className="page-transition">
        <StudioView
          character={activeStar}
          sessionTime={sessionTime}
          initialPlaceId={activeWorldPlaceId}
          onChangePlace={setActiveWorldPlaceId}
          allPlaces={mergedPlaces}
          onOpenNewPlaceCreator={handleOpenNewPlaceCreator}
          onEditPlace={handleEditPlace}
          onEndStream={() => setCurrentView(previousView === 'home' ? 'home' : 'roster')}
          onUpdateCharacter={handleUpdateCharacterInPlace}
          parentalControlMode={gameState.parentalControlUnder18}
        />
      </div>
    );
  }

  // Route 4: Donation / Support View
  if (currentView === 'donation') {
    const returnTarget: View = previousView === 'home' ? 'home' : 'roster';
    return (
      <div key="view-donation" className={`min-h-screen page-transition ${themeStyle.bg}`}>
        <Ticker borderStyle={themeStyle.border} />
        <Navbar
          currentView={currentView}
          setCurrentView={navigateTo}
          gameState={gameState}
          setGameState={setGameState}
          themeStyle={themeStyle}
          onOpenNewStarCustomizer={handleOpenNewStarCustomizer}
        />
        <DonationView
          onReturnHome={() => setCurrentView(returnTarget)}
          returnLabel={returnTarget === 'home' ? 'Return To Game Portal' : 'Return To Talent Hub'}
          themeStyle={themeStyle}
          producerId={firebaseUser?.displayName || gameState.currentProducer}
        />
      </div>
    );
  }

  // Route 5: Producer Login View
  if (currentView === 'login') {
    return (
      <div
        key="view-login"
        className={`min-h-screen page-transition ${themeStyle.bg} ${themeStyle.text} flex flex-col font-sans halftone-bg`}
      >
        <Navbar
          currentView={currentView}
          setCurrentView={navigateTo}
          gameState={gameState}
          setGameState={setGameState}
          themeStyle={themeStyle}
          onOpenNewStarCustomizer={handleOpenNewStarCustomizer}
        />
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="zepeto-card rounded-3xl border-2 border-[#0D0D12]/15 dark:border-white/20 bg-white dark:bg-[#14101E] overflow-hidden max-w-lg w-full shadow-xl">
            <FourColorBar heightClass="h-2.5" />
            <div className="p-5 sm:p-8 lg:p-10 flex flex-col gap-5 sm:gap-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#0D0D12]/12 dark:border-white/15 pb-4">
                <div className="space-y-2">
                  <TvLogo size="md" variant="mytvstar" layout="lockup" />
                  <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#B800B8] dark:text-[#FF5CFF]">
                    Sister Game of My Party World
                  </p>
                  <h2 className="font-brand text-3xl sm:text-4xl tracking-tight leading-none">
                    Producer Sign In
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentView(previousView === 'roster' ? 'roster' : 'home')}
                  className="min-h-[40px] px-3 rounded-xl border border-[#0D0D12]/15 dark:border-white/20 text-xs font-bold flex items-center gap-1.5 hover:bg-[#FF8000] hover:text-[#0D0D12] transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await handleGoogleSignIn();
                    navigateTo('roster');
                  } catch (err) {
                    console.error('Google sign in failed:', err);
                  }
                }}
                className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl font-brand text-lg sm:text-xl border-2 border-[#0D0D12] bg-[#00E038] text-[#0D0D12] hover:bg-[#FF8000] transition-colors flex items-center justify-center gap-2.5 mmorpg-btn"
              >
                <LogIn className="w-5 h-5 shrink-0" />
                <span>Continue With Google</span>
              </button>

              <div className="text-center text-xs font-mono uppercase opacity-55">
                Or continue with a local Producer ID
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider block opacity-70">
                  Producer ID
                </label>
                <input
                  value={gameState.currentProducer}
                  onChange={(e) => setGameState((p) => ({ ...p, currentProducer: e.target.value }))}
                  className="w-full p-3.5 sm:p-4 rounded-2xl text-xl sm:text-2xl font-brand border border-[#0D0D12]/18 dark:border-white/20 bg-zinc-50 dark:bg-[#0B0912] outline-none focus:border-[#0080FF]"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  localStorage.setItem('myTVStar_isLoggedIn', 'true');
                  navigateTo('roster');
                }}
                className="w-full min-h-[52px] py-3.5 px-4 rounded-2xl font-brand text-xl sm:text-2xl border-2 border-[#0D0D12] bg-[#FF00FF] text-[#0D0D12] hover:bg-[#0068D6] hover:text-white transition-colors mmorpg-btn"
              >
                Enter Talent Hub
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Route 6: Roster / Talent Hub View (X Feed Layout)
  return (
    <div key={`view-roster-${rosterMountKey}`} className="page-transition">
      <XFeedView
        gameState={gameState}
        setGameState={setGameState}
        mergedRoster={mergedRoster}
        firebaseUser={firebaseUser}
        cloudPosts={cloudPosts}
        themeStyle={themeStyle}
        initialEraFilter={worldEraFilter}
        onOpenNewStarCustomizer={handleOpenNewStarCustomizer}
        onOpenNewPlaceCreator={handleOpenNewPlaceCreator}
        onEditPlace={handleEditPlace}
        onDeletePlace={handleDeletePlace}
        allPlaces={mergedPlaces}
        onEditStar={handleEditStar}
        onPlayStarInStudio={(star) => handlePlayStarInStudio(star)}
        onPlayStarInPlace={(star, placeId) => handlePlayStarInStudio(star, placeId)}
        onDeleteStar={handleDeleteStar}
        onNavigateView={(view) => navigateTo(view)}
        onSignInGoogle={handleGoogleSignIn}
        onSignOut={signOutUser}
        onCreateCloudPost={async (star, text) => {
          if (!firebaseUser) return;
          await createBroadcastPost(firebaseUser, star, text);
        }}
        onEngageCloudPost={engageBroadcastPost}
      />

      {/* Global Toast Payout Popup */}
      {showPayoutToast && (
        <div className="fixed bottom-20 md:bottom-8 left-4 right-4 sm:left-auto sm:right-8 z-[300] rounded-3xl bg-[#00E038] border border-[#0D0D12]/25 p-4 sm:p-5 font-bebas text-2xl sm:text-3xl text-[#0D0D12] flex items-center gap-4 cn-shadow">
          <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 shrink-0" />
          <div className="min-w-0">
            <div className="leading-none truncate">{payoutMessage}</div>
            <span className="text-xs font-mono font-bold tracking-widest mt-1 block uppercase opacity-75">
              10-Minute Gameplay Payout Credited
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
