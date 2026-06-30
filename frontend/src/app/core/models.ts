export interface AuthResponse {
  userId: number;
  name: string;
  email: string;
  token: string;
  expiresAt: string;
}

export interface Plan {
  id: number;
  name: string;
  type: string;
  monthlyPrice: number;
  maxDevices: number;
  description: string;
}

export interface Subscription {
  id: number;
  planId: number;
  planName: string;
  monthlyPrice: number;
  status: string;
  startDate: string;
  endDate?: string;
  autoRenew: boolean;
}

export interface Band {
  id: number;
  name: string;
  genre: string;
  country: string;
}

export interface Song {
  id: number;
  title: string;
  durationSeconds: number;
  trackNumber: number;
  albumId: number;
  albumTitle: string;
  bandId: number;
  bandName: string;
  previewUrl: string;
}

export interface Album {
  id: number;
  title: string;
  releaseYear: number;
  songs: Song[];
}

export interface BandDetails extends Band {
  bio: string;
  albums: Album[];
}

export interface SearchResult {
  bands: Band[];
  songs: Song[];
}

export interface Favorite {
  id: number;
  type: string;
  songId?: number;
  bandId?: number;
  title: string;
  createdAt: string;
}

export interface Playlist {
  id: number;
  name: string;
  description: string;
  isPublic: boolean;
  songCount: number;
  createdAt: string;
}

export interface PlaylistDetails {
  id: number;
  name: string;
  description: string;
  isPublic: boolean;
  songs: Song[];
}

export interface Transaction {
  id: number;
  merchant: string;
  amount: number;
  currency: string;
  status: string;
  authorizationCode?: string;
  declineReason?: string;
  occurredAt: string;
}
