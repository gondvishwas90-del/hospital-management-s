"use client";

import React, { useState } from "react";
import {
  Bell,
  Camera,
  HelpCircle,
  KeyRound,
  LogOut,
  Shield,
  Trash2,
  UserRound,
  Volume2,
} from "lucide-react";
import { FormSection, SelectField } from "@/components/forms/form-fields";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useHms } from "@/contexts/hms-context";
import { usePreferences } from "@/contexts/preferences-context";
import { RECENT_ACTIVITY } from "@/lib/data/hms-seed";
import { makeInitials } from "@/lib/utils";
import type { NotificationFrequency } from "@/types/preferences.types";

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const { effectivePrefs } = usePreferences();
  const compact = effectivePrefs.components.toggleStyle === "compact";
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border/70 bg-muted/40 px-4 py-3 transition hover:bg-muted">
      <div>
        <div className="text-xs font-semibold text-foreground">{label}</div>
        {description && (
          <div className="text-[11px] text-muted-foreground">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 rounded-full transition-colors ${
          compact ? "h-5 w-9" : "h-6 w-11"
        } ${checked ? "fy-primary" : "bg-border"}`}
      >
        <span
          className={`block rounded-full bg-white shadow transition-transform ${
            compact
              ? `h-3.5 w-3.5 ${checked ? "translate-x-4" : "translate-x-0.5"}`
              : `h-4 w-4 ${checked ? "translate-x-5" : "translate-x-1"}`
          }`}
        />
      </button>
    </label>
  );
}

export function ProfileSettingsSection({ onToast }: { onToast: (msg: string) => void }) {
  const { config, setChangePasswordOpen, setSignedOut } = useHms();
  const { draftPrefs, updateSection } = usePreferences();
  const profile = draftPrefs.profile;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      onToast("Choose an image under 1.2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSection("profile", { avatarDataUrl: reader.result });
        onToast("Profile photo updated");
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="1. Profile Settings"
        icon={<UserRound className="h-4 w-4" />}
      >
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-muted/40 p-4">
          {profile.avatarDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatarDataUrl}
              alt={profile.fullName}
              className="h-16 w-16 rounded-full object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#cdeccf] text-lg font-bold text-[#131a15]">
              {makeInitials(profile.fullName)}
            </div>
          )}

          <div className="flex-1 min-w-[200px]">
            <div className="text-sm font-bold text-foreground">{profile.fullName}</div>
            <div className="text-xs text-muted-foreground">
              {profile.email} &middot; {config.adminRole} &middot; @{profile.username}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <label className="fy-ghost inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium">
                <Camera className="h-3.5 w-3.5" />
                <span>Upload photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
              {profile.avatarDataUrl && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => updateSection("profile", { avatarDataUrl: "" })}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">
              Full Name
            </label>
            <Input
              value={profile.fullName}
              onChange={(e) =>
                updateSection("profile", { fullName: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">
              Email Address
            </label>
            <Input
              type="email"
              value={profile.email}
              onChange={(e) =>
                updateSection("profile", { email: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">
              Phone Number
            </label>
            <Input
              value={profile.phone}
              onChange={(e) =>
                updateSection("profile", { phone: e.target.value })
              }
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-[var(--fy-text)]">
              Username
            </label>
            <Input
              value={profile.username}
              onChange={(e) =>
                updateSection("profile", { username: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border p-4 text-xs">
          <div>
            <div className="font-bold text-foreground">Account Information</div>
            <div className="text-muted-foreground">
              Hospital: {config.hospitalFullName} &middot; Role: {config.adminRole} &middot; Active Workspace
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setChangePasswordOpen(true)}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Change Password</span>
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => setSignedOut(true)}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </FormSection>
    </div>
  );
}

export function NotificationSettingsSection({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const {
    draftPrefs,
    updateSection,
    playNotificationSound,
    sendTestPushNotification,
  } = usePreferences();
  const n = draftPrefs.notifications;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="2. Notification Settings (General across HMS)"
        icon={<Bell className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ToggleRow
            label="In-App Notifications"
            description="Show operational bell badge and banners across modules"
            checked={n.inAppAlerts}
            onChange={(v) => updateSection("notifications", { inAppAlerts: v })}
          />
          <ToggleRow
            label="Browser Push Notifications"
            description="Use browser notification permission for urgent alerts"
            checked={n.pushAlerts}
            onChange={(v) => updateSection("notifications", { pushAlerts: v })}
          />
          <ToggleRow
            label="Sound Notifications"
            description="Play subtle chime for STAT lab or urgent queue alerts"
            checked={n.soundAlerts}
            onChange={(v) => updateSection("notifications", { soundAlerts: v })}
          />
          <ToggleRow
            label="Email Alert Preference"
            description="Flag account preference for email digests when mail server is active"
            checked={n.emailAlerts}
            onChange={(v) => updateSection("notifications", { emailAlerts: v })}
          />
          <ToggleRow
            label="Task Notifications"
            description="Alerts for pending Rx, lab orders, and assigned queues"
            checked={n.taskAlerts}
            onChange={(v) => updateSection("notifications", { taskAlerts: v })}
          />
          <ToggleRow
            label="Reminder Notifications"
            description="Reminders for scheduled OPD appointments and ward rounds"
            checked={n.reminderAlerts}
            onChange={(v) => updateSection("notifications", { reminderAlerts: v })}
          />
          <ToggleRow
            label="System Notifications"
            description="Configuration updates, low-stock alerts, and audit notices"
            checked={n.systemAlerts}
            onChange={(v) => updateSection("notifications", { systemAlerts: v })}
          />
          <div className="rounded-xl border border-border/70 bg-muted/40 px-4 py-3">
            <SelectField
              label="Notification Frequency"
              value={n.frequency}
              placeholder=""
              onChange={(val) =>
                updateSection("notifications", {
                  frequency: val as NotificationFrequency,
                })
              }
              options={[
                { value: "instant", label: "Instant" },
                { value: "daily", label: "Daily Summary" },
                { value: "weekly", label: "Weekly Summary" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              playNotificationSound();
              onToast(
                n.soundAlerts
                  ? "Played notification chime"
                  : "Enable Sound Notifications first"
              );
            }}
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Test Sound</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              sendTestPushNotification(
                "HMS Test Alert",
                "Push alerts are configured for this browser."
              );
              onToast("Sent browser notification request");
            }}
          >
            <Bell className="h-3.5 w-3.5" />
            <span>Test Browser Push</span>
          </Button>
        </div>
      </FormSection>
    </div>
  );
}

export function SecuritySettingsSection({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const { config, setChangePasswordOpen, setSignedOut } = useHms();
  const { draftPrefs, updateSection } = usePreferences();
  const sec = draftPrefs.security;

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6">
      <FormSection
        title="13. Privacy & Security Settings"
        icon={<Shield className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
            <SelectField
              label="General Session Timeout (Auto-lock across HMS)"
              value={String(sec.sessionTimeoutMinutes)}
              placeholder=""
              onChange={(val) =>
                updateSection("security", {
                  sessionTimeoutMinutes: Number(val) as 0 | 15 | 30 | 60 | 120,
                })
              }
              options={[
                { value: "0", label: "Never auto-lock" },
                { value: "15", label: "After 15 minutes of inactivity" },
                { value: "30", label: "After 30 minutes of inactivity" },
                { value: "60", label: "After 1 hour of inactivity" },
                { value: "120", label: "After 2 hours of inactivity" },
              ]}
            />
          </div>

          <ToggleRow
            label="Mask Contact & Email in Header"
            description="Hide full staff email address in shell header & profile cards"
            checked={sec.maskSensitiveContact}
            onChange={(v) =>
              updateSection("security", { maskSensitiveContact: v })
            }
          />
        </div>

        <div className="rounded-2xl border border-border p-4 text-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-foreground">
                Current Browser Session
              </div>
              <div className="text-muted-foreground">
                Signed in as {config.adminName} ({config.adminEmail}) &middot; Local Workspace Session
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setChangePasswordOpen(true)}
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Change Password</span>
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  setSignedOut(true);
                  onToast("Signed out of current session");
                }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>End Session</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className="font-bold text-foreground">Recent Login &amp; Auth Activity</div>
          <div className="divide-y divide-border/70 rounded-xl border border-border">
            {RECENT_ACTIVITY.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div>
                  <span className="font-semibold text-foreground">
                    {ev.action}
                  </span>{" "}
                  <span className="text-muted-foreground">
                    &middot; {ev.actor}
                  </span>
                </div>
                <StatusBadge
                  label={ev.timestamp}
                  tone={ev.action.includes("FAILED") ? "red" : "green"}
                />
              </div>
            ))}
          </div>
        </div>
      </FormSection>
    </div>
  );
}

export function HelpSupportSection({ onToast }: { onToast: (msg: string) => void }) {
  const { setAllToursOpen, setShortcutsOpen } = useHms();
  const [ticketType, setTicketType] = useState<"bug" | "feature">("bug");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");

  return (
    <div className="rounded-[20px] bg-card p-6 shadow-[var(--fy-shadow)] space-y-6 text-xs">
      <FormSection
        title="15. Help & Support Settings"
        icon={<HelpCircle className="h-4 w-4" />}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border p-4">
            <div className="font-bold text-foreground">Software Version</div>
            <div className="mt-1 text-lg font-bold text-[var(--fy-text)]">
              HMS v2.6.0
            </div>
            <div className="text-[11px] text-muted-foreground">
              Next.js 16.5.3 · Fernly Preference Engine
            </div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="font-bold text-foreground">Interactive Guidance</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setAllToursOpen(true)}
              >
                All Tours
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShortcutsOpen(true)}
              >
                Shortcuts
              </Button>
            </div>
          </div>
          <div className="rounded-xl border border-border p-4">
            <div className="font-bold text-foreground">Contact Support</div>
            <div className="mt-1 text-muted-foreground">
              IT Helpdesk · ext. 104 · support@hms.local
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim()) return;
            setSubject("");
            setDetails("");
            onToast(
              ticketType === "bug"
                ? "Problem report saved to local log"
                : "Feature request logged"
            );
          }}
          className="space-y-3 rounded-2xl border border-border p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-foreground">Send Feedback:</span>
            <button
              type="button"
              onClick={() => setTicketType("bug")}
              className={`rounded-full px-3 py-1 font-semibold ${
                ticketType === "bug"
                  ? "fy-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              Report a Problem
            </button>
            <button
              type="button"
              onClick={() => setTicketType("feature")}
              className={`rounded-full px-3 py-1 font-semibold ${
                ticketType === "feature"
                  ? "fy-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              Request a Feature
            </button>
          </div>
          <Input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={
              ticketType === "bug"
                ? "Short summary of the issue..."
                : "Describe the feature you want..."
            }
          />
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Steps or extra context..."
            className="w-full rounded-xl border border-border bg-muted px-3.5 py-2 text-xs text-foreground outline-none"
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm">
              Submit {ticketType === "bug" ? "Problem Report" : "Feature Request"}
            </Button>
          </div>
        </form>
      </FormSection>
    </div>
  );
}
