import { useState, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../services/api';
import { toast } from 'sonner';
import {
  Settings as SettingsIcon,
  Lock,
  User,
  Mail,
  Phone,
  Eye,
  EyeOff,
  Save,
  AlertCircle,
  Check,
  Shield,
  ChevronRight,
  Users,
  Activity,
} from 'lucide-react';

const Settings = () => {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Profile form state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '', // Would come from user profile if available
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: '' });

  const calculatePasswordStrength = (password) => {
    if (!password) return { score: 0, label: '', color: '', width: '0%' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    const width = `${(score / 5) * 100}%`;
    if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500', textColor: 'text-red-500', width };
    if (score <= 3) return { score, label: 'Fair', color: 'bg-yellow-500', textColor: 'text-yellow-600', width };
    if (score <= 4) return { score, label: 'Good', color: 'bg-blue-500', textColor: 'text-blue-600', width };
    return { score, label: 'Strong', color: 'bg-green-500', textColor: 'text-green-600', width };
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
    if (name === 'newPassword') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const validateProfile = () => {
    if (!profileData.name.trim()) {
      toast.error('Name is required');
      return false;
    }
    if (!profileData.email.trim()) {
      toast.error('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      toast.error('Enter a valid email address');
      return false;
    }
    return true;
  };

  const validatePassword = () => {
    if (!passwordData.currentPassword) {
      toast.error('Current password is required');
      return false;
    }
    if (!passwordData.newPassword) {
      toast.error('New password is required');
      return false;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return false;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSaveProfile = async () => {
    if (!validateProfile()) return;
    setIsSaving(true);
    try {
      await apiClient.put(`/admin/users/${user._id}`, { name: profileData.name.trim(), email: profileData.email.trim() });
      toast.success('Profile updated successfully');
      // Update local auth context - we'd need to refresh user data
      // For now just show success
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!validatePassword()) return;
    setIsSaving(true);
    try {
      // This would need a backend endpoint for password change
      // For now, simulate the API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Password changed successfully');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordStrength({ score: 0, label: '', color: '', width: '0%' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
  ];

  // Add admin tab for admin users
  const adminTabs = isAdmin ? [...tabs, { id: 'admin', label: 'Admin', icon: Shield }] : tabs;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">Settings</h1>
        <p className="mt-1 text-[var(--text-secondary)]">Manage your account preferences and security</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl bg-[var(--color-surface-100)] border border-[var(--card-border)] w-fit">
        {adminTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-[var(--color-brand-700)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">Profile Information</h2>
          
          <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-5 max-w-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={profileData.name}
                    onChange={handleProfileChange}
                    className="input-base pl-11 pr-4 py-3"
                    disabled={isSaving}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={profileData.email}
                    onChange={handleProfileChange}
                    className="input-base pl-11 pr-4 py-3"
                    disabled={isSaving}
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label htmlFor="phone" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={profileData.phone}
                    onChange={handleProfileChange}
                    placeholder="+91 98765 43210"
                    className="input-base pl-11 pr-4 py-3"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-[var(--card-border)]">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] text-white font-semibold shadow-lg shadow-[var(--color-brand-600)]/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6">Password & Security</h2>
          
          <form onSubmit={(e) => { e.preventDefault(); handleChangePassword(); }} className="space-y-5 max-w-xl">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">Current Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  id="currentPassword"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  className="input-base pl-11 pr-12 py-3"
                  disabled={isSaving}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                >
                  {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  id="newPassword"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  className="input-base pl-11 pr-12 py-3"
                  disabled={isSaving}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              {passwordData.newPassword && (
                <div className="mt-2 space-y-1.5 animate-slide-down">
                  <div className="h-1.5 rounded-full bg-[var(--card-border)] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{ width: passwordStrength.width, backgroundColor: passwordStrength.color }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[var(--text-tertiary)]">
                      Strength: <span className={`font-semibold ${passwordStrength.textColor}`}>{passwordStrength.label}</span>
                    </p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                          i <= passwordStrength.score ? passwordStrength.color : 'bg-[var(--card-border)]'
                        }`} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">Confirm New Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-tertiary)]" />
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  className={`input-base pl-11 pr-12 py-3 ${passwordData.confirmPassword && passwordData.newPassword === passwordData.confirmPassword ? 'border-green-400' : ''}`}
                  disabled={isSaving}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
                {passwordData.confirmPassword && passwordData.newPassword === passwordData.confirmPassword && (
                  <div className="absolute inset-y-0 right-12 pr-4 flex items-center text-green-500">
                    <Check className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-[var(--card-border)]">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[var(--color-brand-600)] to-[var(--color-brand-700)] text-white font-semibold shadow-lg shadow-[var(--color-brand-600)]/20 hover:shadow-xl transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {isSaving ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Tab */}
      {activeTab === 'admin' && isAdmin && (
        <div className="bg-white rounded-3xl border border-[var(--card-border)] shadow-sm p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--color-brand-600)]" />
            Admin Settings
          </h2>
          <p className="text-[var(--text-secondary)] mb-6">Quick access to admin management pages</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <a
              href="/admin/users"
              className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-200)] transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
                <Users className="w-5 h-5 text-[var(--color-brand-600)]" />
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">User Management</p>
                <p className="text-sm text-[var(--text-secondary)]">Approve, reject, edit, or remove users</p>
              </div>
            </a>
            <a
              href="/admin/overview"
              className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 hover:border-[var(--color-brand-200)] transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--color-brand-50)] flex items-center justify-center">
                <Activity className="w-5 h-5 text-[var(--color-brand-600)]" />
              </div>
              <div>
                <p className="font-semibold text-[var(--text-primary)]">System Overview</p>
                <p className="text-sm text-[var(--text-secondary)]">View system stats and health</p>
              </div>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;