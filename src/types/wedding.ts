export interface CouplePerson {
  fullName: string;
  shortName: string;
  title: string;
  fatherName: string;
  motherName: string;
  orderInFamily: string;
  bio: string;
  instagram: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface ScheduleItem {
  time: string;
  title: string;
  description: string;
  iconName: string;
}

export interface ContactItem {
  name: string;
  relation: string;
  phone: string;
  whatsappMessage: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  category: string;
  description: string;
  priceEstimate: string;
  platform: string;
  storeLink: string;
  isReserved: boolean;
}

export interface BlessingItem {
  id: string;
  arabic: string;
  translation: string;
  source: string;
}

export interface WeddingAssets {
  heroStemUrl: string;
  monogramUrl: string;
  floralBottomUrl: string;
  floralLeftUrl: string;
  floralRightUrl: string;
  floralTopRightUrl: string;
  sunbirdUrl: string;
  butterflyUrl: string;
  qrMapsUrl: string;
  qrWazeUrl: string;
}

export interface WeddingConfig {
  couple: {
    groom: CouplePerson;
    bride: CouplePerson;
    familySideNote: string;
  };
  quote: {
    arabic: string;
    translationMalay: string;
    source: string;
  };
  event: {
    title: string;
    invitationGreeting: string;
    invitationMessage: string;
    date: string;
    dateDisplay: string;
    hijriDate: string;
    receptionTime: string;
    akad: {
      date: string;
      time: string;
      venue: string;
    };
    resepsi: {
      date: string;
      time: string;
      venue: string;
    };
    venueName: string;
    venueHall: string;
    venueAddress: string;
    parkingInfo: string;
    coordinates: {
      lat: number;
      lng: number;
    };
    googleMapsEmbedUrl: string;
    googleMapsUrl: string;
    wazeUrl: string;
    dressCode: {
      title: string;
      description: string;
      colorPalette: ColorSwatch[];
    };
    schedule: ScheduleItem[];
  };
  audio: {
    enabled: boolean;
    title: string;
    artist: string;
    src: string;
    source: string;
    autoPlayPrompt: boolean;
    autoLoop: boolean;
  };
  rsvp: {
    enabled: boolean;
    deadline: string;
    deadlineDisplay: string;
    maxPaxPerGuest: number;
    allowKids: boolean;
  };
  contacts: ContactItem[];
  salamKaut: {
    enabled: boolean;
    bankName: string;
    accountName: string;
    accountNumber: string;
    qrCodeUrl: string;
    instructionText: string;
  };
  wishlist: WishlistItem[];
  blessings: BlessingItem[];
  admin: {
    pin: string;
  };
  seo: {
    siteName: string;
    title: string;
    description: string;
    url: string;
    keywords: string[];
  };
  assets: WeddingAssets;
}

export interface QrOverrides {
  mapsUrl?: string;
  wazeUrl?: string;
}

export interface TimelineState {
  time: number;
  camX: number;
  camY: number;
  camZ: number;
  heroStemProgress: number;
  heroStemOpacity: number;
  monogramProgress: number;
  monogramOpacity: number;
  monogramScale: number;
  monogramSheen: number;
  floralBottomProgress: number;
  floralBottomOpacity: number;
  floralBottomY: number;
  floralLeftProgress: number;
  floralLeftOpacity: number;
  floralRightProgress: number;
  floralRightOpacity: number;
  floralTopRightProgress: number;
  floralTopRightOpacity: number;
  sunbirdOpacity: number;
  sunbirdT: number;
  sunbirdScale: number;
  sunbirdRest: number;
  butterflyOpacity: number;
  butterflyT: number;
  butterflyScale: number;
  butterflyRest: number;
  dustOpacity: number;
}

export interface StageController {
  seekAndPause: (seconds: number) => void;
  play: () => void;
  pause: () => void;
  restart: () => void;
  getWebGLCanvas: () => HTMLCanvasElement | null;
  getOverlayElement: () => HTMLDivElement | null;
  setPrintScheduleMode: (enabled: boolean) => void;
}
