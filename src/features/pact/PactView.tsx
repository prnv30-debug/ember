import { useState } from 'react';
import { PixelPortrait } from '../../components/PixelPortrait';
import { HEARTBEAT_PRESETS } from '../../data/mockData';
import { useEmberStore } from '../../store/useEmberStore';
import { safeCopyText } from '../../utils/platform';

export function PactView() {
  const {
    pactMembers,
    pactInviteCode,
    bonfire,
    dailyRitual,
    userStrugglingPing,
    liveHoldOnPulseCount,
    toggleDailyCheckIn,
    sendStrugglingPing,
    sendHeartbeatToMember,
    sendLiveHoldOnPulse,
    simulatePactMemberJoin,
  } = useEmberStore();

  const [copied, setCopied] = useState(false);
  const [newAllyName, setNewAllyName] = useState('');
  const [allyError, setAllyError] = useState<string | null>(null);
  const [activeMemberId, setActiveMemberId] = useState<string | null>(null);

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}/?pact=${pactInviteCode}`;
    const ok = await safeCopyText(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAddAlly = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAllyName.trim()) {
      setAllyError('Enter an ally name before simulating a join.');
      return;
    }
    setAllyError(null);
    simulatePactMemberJoin(newAllyName);
    setNewAllyName('');
  };

  const surfedCount = pactMembers.filter((m) => m.surfedToday).length;

  return (
    <section data-surface="paper" className="sub-sec space-y-12">
      {/* Shared Bonfire Header */}
      <div className="grid-swiss gap-y-8">
        <div className="col-1-3 space-y-2">
          <span className="t-micro block">(Pocket Pact · 2–4 Allies)</span>
          <p className="t-lead t-num">
            BONFIRE LV.{bonfire.level}
          </p>
          <p className="t-micro">
            {surfedCount}/{pactMembers.length} lit today · {bonfire.sharedDays} shared days
          </p>
        </div>

        <div className="col-5-12 space-y-6">
          <h1 className="t-h1" tabIndex={-1}>
            Quiet presence, shared bonfire
          </h1>
          <p className="t-body">
            No chat feed clutter. Send a one-tap struggle ping, reply with preset heartbeats, or pulse &ldquo;Hold On&rdquo; while a friend surfs an urge.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={sendStrugglingPing}
              className="btn-primary"
            >
              {userStrugglingPing ? 'Struggling Ping Active' : "I'm Struggling — Ping"}
            </button>
            <button
              type="button"
              onClick={toggleDailyCheckIn}
              aria-pressed={dailyRitual.checkedInToday}
              className="btn-outline"
            >
              {dailyRitual.checkedInToday ? 'Checked In Today' : '1-Tap Check-In'}
            </button>
            <button
              type="button"
              onClick={sendLiveHoldOnPulse}
              className="btn-outline t-num"
            >
              Hold On Pulse ({liveHoldOnPulseCount})
            </button>
          </div>
        </div>
      </div>

      {/* 32x32 Pixel Portrait Cards */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-6">
          <div className="col-1-3">
            <span className="t-micro">(Pact Circle · {pactMembers.length}/4)</span>
          </div>

          <div className="col-5-12 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[var(--ink)]">
            {pactMembers.map((member) => {
              const isReplying = activeMemberId === member.id;
              return (
                <div
                  key={member.id}
                  className="p-5 border-r border-b border-[var(--ink)] space-y-4 flex flex-col justify-between"
                >
                  <div className="flex items-start gap-4">
                    <PixelPortrait seed={member.id} name={member.name} size={80} />
                    <div className="space-y-1">
                      <h2 className="t-lead">{member.name}</h2>
                      <p className="t-micro opacity-80">{member.role}</p>
                      <span
                        className="track-chip mt-1"
                        data-track={
                          member.status === 'struggling'
                            ? 'coral'
                            : member.surfedToday
                              ? 'mint'
                              : 'lavender'
                        }
                      >
                        {member.status === 'struggling'
                          ? 'NEEDS HEARTBEAT'
                          : member.surfedToday
                            ? 'SURFED TODAY'
                            : 'CHECKED IN'}
                      </span>
                    </div>
                  </div>

                  {member.lastHeartbeat && (
                    <p className="t-micro border-t border-[var(--ink)] pt-2">
                      Heartbeat: &ldquo;{member.lastHeartbeat}&rdquo;
                    </p>
                  )}

                  {!isReplying ? (
                    <button
                      type="button"
                      onClick={() => setActiveMemberId(member.id)}
                      className="btn-outline btn-sm w-full"
                    >
                      Send Preset Heartbeat
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      {HEARTBEAT_PRESETS.map((msg) => (
                        <button
                          key={msg}
                          type="button"
                          onClick={() => {
                            sendHeartbeatToMember(member.id, msg);
                            setActiveMemberId(null);
                          }}
                          className="w-full text-left px-3 py-2 border border-[var(--ink)] bg-[var(--sodium)] text-[var(--ink)] t-micro hover:bg-[var(--blue)] hover:text-[var(--paper)] cursor-pointer"
                        >
                          {msg}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Invite & Local Demo Join */}
      <div className="rule-t pt-12">
        <div className="grid-swiss gap-y-6">
          <div className="col-1-3">
            <span className="t-micro">(Invite Code)</span>
          </div>
          <div className="col-5-12 space-y-4">
            <div className="border border-[var(--ink)] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="t-micro block">(Local code)</span>
                <span className="t-h2 t-num">{pactInviteCode}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn-primary btn-sm"
              >
                {copied ? 'Copied' : 'Copy Invite Link'}
              </button>
            </div>

            {pactMembers.length < 4 && (
              <form
                onSubmit={handleAddAlly}
                noValidate
                className="space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newAllyName}
                    onChange={(e) => {
                      setNewAllyName(e.target.value);
                      if (allyError) setAllyError(null);
                    }}
                    placeholder="Simulate ally joining (name)"
                    aria-label="Simulate ally joining"
                    aria-invalid={Boolean(allyError)}
                    aria-describedby={allyError ? 'ally-name-error' : undefined}
                    className="input-swiss flex-1"
                  />
                  <button type="submit" className="btn-primary shrink-0">
                    Simulate Join
                  </button>
                </div>
                {allyError && (
                  <p
                    id="ally-name-error"
                    role="alert"
                    className="t-micro text-[var(--ink)] bg-[var(--danger)] px-2 py-1 inline-block font-semibold"
                  >
                    {allyError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
