'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Shield, ShieldOff, Ban, CheckCircle } from 'lucide-react';
import { updateUserRole, toggleBlockUser } from '@/app/actions/users';

interface Props {
  userId: string;
  currentRole: 'user' | 'admin';
  isBlocked: boolean;
  isSelf: boolean;
}

export function UserActions({ userId, currentRole, isBlocked, isSelf }: Props) {
  const [role, setRole] = useState(currentRole);
  const [blocked, setBlocked] = useState(isBlocked);
  const [loading, setLoading] = useState(false);

  const handleRoleToggle = async () => {
    if (isSelf) return toast.error("You can't change your own role");
    setLoading(true);
    const newRole = role === 'admin' ? 'user' : 'admin';
    const result = await updateUserRole(userId, newRole);
    if (result.error) {
      toast.error(result.error);
    } else {
      setRole(newRole);
      toast.success(`Role changed to ${newRole}`);
    }
    setLoading(false);
  };

  const handleBlockToggle = async () => {
    if (isSelf) return toast.error("You can't block yourself");
    setLoading(true);
    const result = await toggleBlockUser(userId, !blocked);
    if (result.error) {
      toast.error(result.error);
    } else {
      setBlocked(!blocked);
      toast.success(blocked ? 'User unblocked' : 'User blocked');
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center gap-1">
      <button
        onClick={handleRoleToggle}
        disabled={loading || isSelf}
        title={role === 'admin' ? 'Remove admin' : 'Make admin'}
        className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors disabled:opacity-30"
      >
        {role === 'admin' ? <ShieldOff className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
      </button>
      <button
        onClick={handleBlockToggle}
        disabled={loading || isSelf}
        title={blocked ? 'Unblock user' : 'Block user'}
        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-30"
      >
        {blocked ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
      </button>
    </div>
  );
}
