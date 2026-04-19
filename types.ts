export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'worker' | 'client' | 'admin';
  skills: string[];
  rating: number;
  reviewsCount: number;
  completionRate: number;
  verificationLevel: number;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  trustScore: number;
  walletBalance: number;
  escrowBalance: number;
  isOnline?: boolean;
  availabilityStatus?: 'available' | 'busy' | 'offline';
  createdAt: string;
  bio?: string;
}

export interface Gig {
  id: string;
  title: string;
  description: string;
  category: string;
  subCategory?: string;
  budget: number;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  clientUid: string;
  workerUid?: string;
  type?: 'instant' | 'scheduled';
  status: 'open' | 'assigned' | 'on-the-way' | 'arrived' | 'in-progress' | 'completed' | 'disputed';
  createdAt: string;
  boosted: boolean;
  applicationsCount: number;
  step: number; // 1-5
  requiredSkills?: string[];
  clientRating?: number;
}

export interface Auction {
  id: string;
  gigId: string;
  title: string;
  category: string;
  currentBid: number;
  highestBidderUid?: string;
  reservePrice: number;
  buyNowPrice: number;
  endTime: string;
  bidsCount: number;
  biddersCount: number;
  status: 'active' | 'ended';
}

export interface Bid {
  id: string;
  auctionId: string;
  bidderUid: string;
  bidderName: string;
  amount: number;
  timestamp: string;
}

export interface Transaction {
  id: string;
  userUid: string;
  type: 'in' | 'out';
  amount: number;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: any;
}

export interface Application {
  id: string;
  gigId: string;
  workerUid: string;
  workerName: string;
  workerPhoto?: string;
  workerRating: number;
  workerVerificationLevel?: number;
  coverLetter: string;
  proposedBudget: number;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: any;
}

export interface Message {
  id: string;
  chatId: string;
  senderUid: string;
  text: string;
  timestamp: any; // Using any for Firestore Timestamp compatibility
  read: boolean;
}

export interface Chat {
  id: string;
  participants: string[];
  participantsNames?: string[];
  lastMessage?: string;
  lastMessageTimestamp?: any;
  unreadCount?: { [uid: string]: number };
  gigId?: string; // Optional link to a gig
}

export interface Review {
  id: string;
  gigId: string;
  reviewerUid: string;
  revieweeUid: string;
  rating: number;
  comment: string;
  timestamp: any;
  role: 'client' | 'worker'; // Role of the reviewer
}

export interface Dispute {
  id: string;
  gigId: string;
  raisedByUid: string;
  raisedByName: string;
  otherPartyUid: string;
  reason: string;
  details: string;
  evidenceUrls?: string[];
  status: 'pending' | 'under-review' | 'resolved' | 'dismissed';
  createdAt: any;
  resolvedAt?: any;
  resolution?: string;
}
