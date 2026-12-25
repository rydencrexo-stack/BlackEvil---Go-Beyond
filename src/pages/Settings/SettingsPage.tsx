import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { API_CONFIG } from '../../services/api';
import { ActionButton, PageHeader, Panel, SegmentedTabs } from '../../components/shared/UI';
import { GlassSelect } from '../../components/shared/GlassSelect';

export function SettingsPage() {
  const { theme, setTheme, user, signOut, toast } = useApp();
  const [criticalAlerts, setCriticalAlerts] = useState(true);
  const [soarDigest, setSoarDigest] = useState(true);
  const [retention, setRetention] = useState('365 days');
  const [apiUrl, setApiUrl] = useState(API_CONFIG.baseUrl || '');

  return (
    <div className="space-y-2 max-w-4xl">
      <PageHeader
        kicker="System · Workspace Preferences"
        title="Settings"
        description="Configure interface theme, notification preferences, retention policy, and future Python FastAPI backend endpoint reference."
      />

      <Panel className="space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Switch between the matte-black SOC command theme and light analysis theme.
          </p>
        </div>
        <SegmentedTabs
          value={theme}
          onChange={(next) => {
            setTheme(next);
            toast(`Switched interface theme to ${next} mode.`, 'info');
          }}
          options={[
            { id: 'dark', label: 'Dark Mode (Default)' },
            { id: 'light', label: 'Light Mode' },
          ]}
        />
      </Panel>

      <Panel className="space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Alert &amp; Notification Preferences</h2>
        <div className="divide-y divide-[var(--border-subtle)] text-xs">
          <label className="py-3 flex items-center justify-between gap-2 cursor-pointer">
            <div>
              <div className="font-medium text-[var(--text-primary)]">Critical Threat Notifications</div>
              <div className="text-[var(--text-muted)] mt-0.5">Display badge alerts for critical incidents and canary triggers.</div>
            </div>
            <input
              type="checkbox"
              checked={criticalAlerts}
              onChange={(e) => setCriticalAlerts(e.target.checked)}
              className="accent-[#E11D48] w-4 h-4"
            />
          </label>
          <label className="py-3 flex items-center justify-between gap-2 cursor-pointer">
            <div>
              <div className="font-medium text-[var(--text-primary)]">SOAR Approval Reminders</div>
              <div className="text-[var(--text-muted)] mt-0.5">Surface pending human-in-the-loop containment queues.</div>
            </div>
            <input
              type="checkbox"
              checked={soarDigest}
              onChange={(e) => setSoarDigest(e.target.checked)}
              className="accent-[#E11D48] w-4 h-4"
            />
          </label>
          <div className="py-3 flex items-center justify-between gap-2">
            <div>
              <div className="font-medium text-[var(--text-primary)]">Simulated Evidence Retention</div>
              <div className="text-[var(--text-muted)] mt-0.5">Default archive policy shown inside Log Sources.</div>
            </div>
            <GlassSelect
              ariaLabel="Simulated Evidence Retention"
              value={retention}
              onChange={setRetention}
              options={['90 days', '180 days', '365 days', '730 days']}
            />
          </div>
        </div>
      </Panel>

      <Panel className="space-y-2">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Backend Integration Target</h2>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          Currently running in <span className="font-mono text-[#D946EF]">{API_CONFIG.mode}</span> mode. Supply a Python FastAPI base URL via environment variable <code className="font-mono">VITE_API_BASE_URL</code> when ready to connect live telemetry.
        </p>
        <input
          value={apiUrl}
          onChange={(e) => setApiUrl(e.target.value)}
          placeholder="https://api.your-soc-backend.example/api/v1"
          className="w-full px-3.5 py-2 text-xs font-mono rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] focus:outline-none focus:border-[#E11D48]"
        />
        <div className="flex flex-wrap gap-2 pt-1">
          <ActionButton
            variant="primary"
            onClick={() => toast('Preferences saved locally for this demo session.', 'success')}
          >
            Save Preferences
          </ActionButton>
          <ActionButton variant="danger" onClick={signOut}>
            Sign Out ({user?.email})
          </ActionButton>
        </div>
      </Panel>
    </div>
  );
}
