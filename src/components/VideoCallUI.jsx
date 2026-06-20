import { useState } from "react";
import {
  CallingState,
  ParticipantView,
  ParticipantsAudio,
  StreamCall,
  StreamVideo,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import "@stream-io/video-react-sdk/dist/css/styles.css";
import { cn } from "../lib/utils";

function participantMatches(participant, profile) {
  if (!participant || !profile) {
    return false;
  }

  const candidateIds = [profile._id, profile.clerkId, profile.id].filter(Boolean);
  return candidateIds.includes(participant.userId);
}

function resolveParticipantSlots(session, localParticipant, remoteParticipants) {
  const allParticipants = [localParticipant, ...(remoteParticipants || [])].filter(Boolean);
  const interviewer =
    allParticipants.find((participant) => participantMatches(participant, session?.interviewer)) ||
    localParticipant ||
    remoteParticipants?.[0] ||
    null;

  const candidate =
    allParticipants.find((participant) => participantMatches(participant, session?.participant)) ||
    allParticipants.find((participant) => participant?.sessionId !== interviewer?.sessionId) ||
    null;

  return { interviewer, candidate };
}

function formatRoleLabel(baseName, fallbackRole) {
  return baseName ? `${baseName} (${fallbackRole})` : fallbackRole;
}

function IconMic() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15a3 3 0 0 0 3-3V7a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" />
      <path d="M19 11.5a7 7 0 0 1-14 0" />
      <path d="M12 18.5V21" />
    </svg>
  );
}

function IconMicOff() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 4 16 16" />
      <path d="M15 9.5V7a3 3 0 0 0-5.08-2.12" />
      <path d="M9 9v3a3 3 0 0 0 4.86 2.35" />
      <path d="M19 11.5a7 7 0 0 1-11.34 5.52" />
      <path d="M12 18.5V21" />
    </svg>
  );
}

function IconCamera() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 8.5A2.5 2.5 0 0 1 6 6h8a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 14 18H6a2.5 2.5 0 0 1-2.5-2.5v-7Z" />
      <path d="m16.5 10 4-2.5v9l-4-2.5" />
    </svg>
  );
}

function IconCameraOff() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 4 16 16" />
      <path d="M16.5 10 20.5 7.5v9l-4-2.5" />
      <path d="M6 6h8a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 14 18H6a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 5.16 6.1" />
    </svg>
  );
}

function IconVolume() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10h4l5-4v12l-5-4H4Z" />
      <path d="M17 9a4 4 0 0 1 0 6" />
      <path d="M19.5 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}

function IconVolumeOff() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 4 16 16" />
      <path d="M4 10h4l5-4v12l-5-4H4Z" />
      <path d="m16 10 4 4" />
      <path d="m20 10-4 4" />
    </svg>
  );
}

function IconLeave() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 15.5c1.7-1.5 4.14-2.5 9-2.5s7.3 1 9 2.5" />
      <path d="m9.5 14.75 1.5 2.75h2l1.5-2.75" />
    </svg>
  );
}

function ControlButton({ active, danger = false, title, onClick, disabled, children }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full border transition",
        "border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:text-violet-600",
        "dark:border-white/10 dark:bg-[#0b1320] dark:text-slate-200 dark:hover:border-violet-500/40 dark:hover:text-violet-300",
        active && !danger && "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-200",
        danger && "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200",
        disabled && "cursor-not-allowed opacity-60"
      )}
    >
      <span className="video-control-icon">{children}</span>
    </button>
  );
}

function ParticipantTile({ participant, title, emptyLabel, accent = "emerald" }) {
  const ring =
    accent === "emerald"
      ? "shadow-[0_0_0_4px_rgba(16,185,129,0.15)]"
      : "shadow-[0_0_0_4px_rgba(124,58,237,0.15)]";

  return (
    <div className="relative overflow-hidden rounded-[22px] border border-slate-200 bg-[#0a1120] dark:border-white/10">
      <div className="relative h-[108px] overflow-hidden sm:h-[118px]">
        {participant ? (
          <ParticipantView participant={participant} muteAudio={true} />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(90,102,255,0.26),_transparent_52%),_#0a1120] text-5xl font-semibold text-white">
            {emptyLabel}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/85 to-transparent px-3 py-2.5 text-sm text-white">
          <div className="flex min-w-0 items-center gap-2">
            <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400", ring)} />
            <span className="truncate font-medium">{title}</span>
          </div>
          {participant?.isLocalParticipant ? null : participant ? (
            <span className="rounded-full bg-white/10 px-2 py-1 text-[11px] uppercase tracking-[0.2em]">
              remote
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CallContent({ session, onLeave }) {
  const {
    useCallCallingState,
    useCameraState,
    useLocalParticipant,
    useMicrophoneState,
    useRemoteParticipants,
  } = useCallStateHooks();
  const callingState = useCallCallingState();
  const localParticipant = useLocalParticipant();
  const remoteParticipants = useRemoteParticipants() || [];
  const { camera, isTogglePending: isCameraPending, optionsAwareIsMute: isCameraMuted } = useCameraState();
  const { microphone, isTogglePending: isMicrophonePending, optionsAwareIsMute: isMicrophoneMuted } =
    useMicrophoneState();
  const [speakerEnabled, setSpeakerEnabled] = useState(true);

  if (callingState === CallingState.JOINING) {
    return (
      <div className="flex h-full items-center justify-center rounded-[28px] border border-slate-200 bg-white text-sm text-slate-500 dark:border-white/10 dark:bg-[#0b1320] dark:text-slate-400">
        Joining video room...
      </div>
    );
  }

  const { interviewer, candidate } = resolveParticipantSlots(session, localParticipant, remoteParticipants);
  const interviewerName = formatRoleLabel(session?.interviewer?.name, "Interviewer");
  const candidateName = formatRoleLabel(session?.participant?.name, "Candidate");

  async function toggleMicrophone() {
    if (!microphone) {
      return;
    }
    if (isMicrophoneMuted) {
      await microphone.enable();
      return;
    }
    await microphone.disable();
  }

  async function toggleCamera() {
    if (!camera) {
      return;
    }
    if (isCameraMuted) {
      await camera.enable();
      return;
    }
    await camera.disable();
  }

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <ParticipantsAudio
        participants={remoteParticipants}
        audioProps={{
          autoPlay: true,
          playsInline: true,
          muted: !speakerEnabled,
        }}
      />

      <ParticipantTile participant={interviewer} title={interviewerName} emptyLabel="I" accent="violet" />
      <ParticipantTile participant={candidate} title={candidateName} emptyLabel="C" accent="emerald" />

      <div className="flex items-center justify-center gap-3 rounded-[22px] border border-slate-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-[#0b1320]">
        <ControlButton
          title={isMicrophoneMuted ? "Turn microphone on" : "Mute microphone"}
          onClick={toggleMicrophone}
          disabled={isMicrophonePending}
          active={!isMicrophoneMuted}
        >
          {isMicrophoneMuted ? <IconMicOff /> : <IconMic />}
        </ControlButton>
        <ControlButton
          title={isCameraMuted ? "Turn camera on" : "Turn camera off"}
          onClick={toggleCamera}
          disabled={isCameraPending}
          active={!isCameraMuted}
        >
          {isCameraMuted ? <IconCameraOff /> : <IconCamera />}
        </ControlButton>
        <ControlButton
          title={speakerEnabled ? "Mute incoming audio" : "Unmute incoming audio"}
          onClick={() => setSpeakerEnabled((current) => !current)}
          active={speakerEnabled}
        >
          {speakerEnabled ? <IconVolume /> : <IconVolumeOff />}
        </ControlButton>
        <ControlButton title="Leave room" onClick={onLeave} danger>
          <IconLeave />
        </ControlButton>
      </div>
    </div>
  );
}

function StreamRoom({ session, call, client, onLeave }) {
  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <CallContent session={session} onLeave={onLeave} />
      </StreamCall>
    </StreamVideo>
  );
}

export default function VideoCallUI({ session, streamClient, call, loading, error, onLeave }) {
  if (loading) {
    return (
      <div className="flex h-full min-h-0 items-center justify-center rounded-[28px] border border-slate-200 bg-white text-sm text-slate-500 dark:border-white/10 dark:bg-[#0b1320] dark:text-slate-400">
        Connecting to Stream...
      </div>
    );
  }

  if (streamClient && call) {
    return <StreamRoom session={session} client={streamClient} call={call} onLeave={onLeave} />;
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-hidden rounded-[28px] border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0b1320]">
      <div className="rounded-[22px] bg-[#0a1120] px-4 py-4 text-slate-50">
        <div className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">Live Interview</div>
        <div className="mt-2 text-lg font-semibold">{session?.problemTitle || "Interview room"}</div>
        <div className="mt-2 text-sm text-slate-300">
          {error || "Camera and microphone controls appear as soon as Stream finishes connecting."}
        </div>
      </div>

      <ParticipantTile participant={null} title="Interviewer" emptyLabel="I" accent="violet" />
      <ParticipantTile participant={null} title="Candidate" emptyLabel="C" accent="emerald" />

      <div className="flex items-center justify-center gap-3 rounded-[22px] border border-slate-200 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-[#0b1320]">
        <ControlButton title="Mute microphone" active>
          <IconMic />
        </ControlButton>
        <ControlButton title="Turn camera off" active>
          <IconCamera />
        </ControlButton>
        <ControlButton title="Mute incoming audio" active>
          <IconVolume />
        </ControlButton>
        <ControlButton title="Leave room" danger onClick={onLeave}>
          <IconLeave />
        </ControlButton>
      </div>
    </div>
  );
}
