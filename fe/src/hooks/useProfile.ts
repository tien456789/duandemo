import { useState, useEffect } from "react";
import { getUserProfile, IUserProfile } from "@/api/profile";

export function useProfile(username?: string) {
  const [profile, setProfile] = useState<IUserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username) return;
    
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getUserProfile(username);
        if (response.success) {
          setProfile(response.data);
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Không thể tải thông tin người dùng");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [username]);

  return { profile, loading, error };
}

export default useProfile;

