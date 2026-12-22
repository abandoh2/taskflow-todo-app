import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { fetchProfile, updateProfileName } from '../services/profileService';
import { validatePassword } from '../lib/validation';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function ProfilePage() {
  const { user, updatePassword, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetchProfile(user.id)
      .then((profile) => {
        if (profile?.full_name) setFullName(profile.full_name);
      })
      .catch(() => {
        // Ignore if profile hasn't loaded yet
      });
  }, [user]);

  async function handleSaveName(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingName(true);
    try {
      await updateProfileName(user.id, fullName);
      showToast('Profile updated.', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    const err = validatePassword(newPassword, { isSignup: true });
    if (err) {
      setPasswordError(err);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setPasswordError(null);
    setSavingPassword(true);
    const { error } = await updatePassword(newPassword);
    setSavingPassword(false);
    if (error) {
      setPasswordError(error);
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password updated successfully.', 'success');
  }

  async function handleLogout() {
    await signOut();
    showToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Profile & Security
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account details and password.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2.5">
          <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Account Details</h2>
        </div>
        <form onSubmit={handleSaveName} className="max-w-md space-y-4">
          <Input label="Email address" value={user?.email ?? ''} disabled />
          <Input
            label="Display name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your name"
          />
          <Button type="submit" loading={savingName}>
            Save profile
          </Button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Update Password</h2>
        </div>
        <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
          <Input
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            error={passwordError}
          />
          <Button type="submit" loading={savingPassword}>
            Update password
          </Button>
        </form>
      </section>

      <section className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Sign out</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            End your current session on this browser.
          </p>
        </div>
        <Button variant="secondary" onClick={handleLogout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </Button>
      </section>
    </div>
  );
}
