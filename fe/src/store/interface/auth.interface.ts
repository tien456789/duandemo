export interface IMember {
  id: number;
  username: string;
  token: string;
  realName: string | null;
  country: string | null;
  avatar: string | null;
  promotionCode: string | null;
  loginCount: number;
  superPartner: string | null;
  promotionPrefix: string;
  signInAbility: boolean;
  firstLevel: number;
  secondLevel: number;
  thirdLevel: number;
  signInActivity: boolean;
  memberRate: string | null;
}

export interface IAuthState {
  isLogin: boolean;
  member: IMember | null;
  setMember: (member: IMember | null) => void;
  logout: () => void;
}
