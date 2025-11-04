import { StateCreator } from "zustand";
import { IAuthState } from "../interface/auth.interface";

export const AuthSlice: StateCreator<IAuthState> = (set) => ({
  isLogin: false,
  member: null,
  setMember: (member) => {
    set({ member, isLogin: !!member });
    if (member) {
      localStorage.setItem("MEMBER", JSON.stringify(member));
    } else {
      localStorage.removeItem("MEMBER");
    }
  },
  logout: () => {
    set({ member: null, isLogin: false });
    localStorage.removeItem("TOKEN");
    localStorage.removeItem("USERKEY");
    localStorage.removeItem("MEMBER");
  },
});
