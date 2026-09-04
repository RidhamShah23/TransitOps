import { Settings as SettingsIcon, Lock, Shield, ChevronRight } from 'lucide-react';

const Settings = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-main)] tracking-tight">Settings</h1>
        <p className="mt-1 text-[var(--text-muted)]">Manage your application preferences</p>
      </div>

      {/* Settings Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-[var(--card-border)] p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <SettingsIcon className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--text-main)]">Application Settings</h2>
            <p className="text-sm text-[var(--text-muted)]">Configure your preferences</p>
          </div>
        </div>

        <div className="grid gap-4">
          <button className="flex items-center gap-3 w-full p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 transition-all duration-200 text-left">
            <Lock className="w-5 h-5 text-[var(--primary)]" />
            <div className="flex-1">
              <p className="font-semibold text-[var(--text-main)]">Security</p>
              <p className="text-sm text-[var(--text-muted)]">Change password, security keys</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>

          <button className="flex items-center gap-3 w-full p-4 rounded-2xl border border-[var(--card-border)] hover:bg-[var(--background)]/50 transition-all duration-200 text-left">
            <Shield className="w-5 h-5 text-blue-500" />
            <div className="flex-1">
              <p className="font-semibold text-[var(--text-main)]">Permissions</p>
              <p className="text-sm text-[var(--text-muted)]">Manage user roles and permissions</p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;