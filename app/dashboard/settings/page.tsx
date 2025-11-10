"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiGet, apiPut } from "@/lib/api";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, User } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002";

export default function SettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/(auth)/login");
      return;
    }

    setUsername(user.username || "");
    setLoading(false);
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      addToast({
        type: "error",
        message: "Username cannot be empty",
      });
      return;
    }

    try {
      setUpdating(true);

      const response = await apiPut(`${API_URL}/users/username`, {
        username: username.trim(),
      });

      if (response.success) {
        addToast({
          type: "success",
          message: "Username updated successfully!",
        });

        // Update local auth context if needed
        // Note: In a real app, you might want to refresh the user context
      } else {
        addToast({
          type: "error",
          message: response.error || "Failed to update username",
        });
      }
    } catch (error: any) {
      addToast({
        type: "error",
        message: error.message || "Failed to update username",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Account Settings</h1>
        <p className="text-slate-600">Manage your account preferences and profile</p>
      </div>

      <div className="space-y-6">
        {/* Profile Information */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <User className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Profile Information</h2>
              <p className="text-sm text-slate-600">Your account details</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={user?.fullName || ""}
                disabled
                className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600"
              />
              <p className="text-xs text-slate-500 mt-1">Your name cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600"
              />
              <p className="text-xs text-slate-500 mt-1">Your email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Role
              </label>
              <input
                type="text"
                value={user?.role || ""}
                disabled
                className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-600 capitalize"
              />
              <p className="text-xs text-slate-500 mt-1">Your role cannot be changed</p>
            </div>
          </div>
        </Card>

        {/* Username Settings */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">Username</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="Enter your username"
                disabled={updating}
              />
              <p className="text-xs text-slate-500 mt-1">
                This is how other users will see you in the system
              </p>
            </div>

            <div className="pt-4">
              <Button
                type="submit"
                disabled={updating || !username.trim() || username === user?.username}
                className="bg-orange-600 hover:bg-orange-700"
              >
                {updating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Updating...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}