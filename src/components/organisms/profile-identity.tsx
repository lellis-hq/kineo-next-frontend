import { Avatar } from "@/components/atoms/avatar";
import { Button } from "@/components/atoms/button";
import { CheckIcon, PencilIcon } from "@/components/atoms/icons";
import {
  completenessSentence,
  formatMemberSince,
  PROFILE_TYPE_LABELS,
  profileCompleteness,
  SPECIALTY_LABELS,
} from "@/lib/profile";
import type { ApiProfile, ApiUser } from "@/lib/types/api";

/**
 * The top of /profile: who the member is, in one clean line under a hairline —
 * name, practice, city, the RPPS number once verified — and the edit action.
 */
export function ProfileIdentity({
  user,
  profile,
  avatarUrl,
  onEditProfile,
}: {
  user: ApiUser;
  profile: ApiProfile;
  /** The uploaded photo wins over the legacy better-auth image URL. */
  avatarUrl?: string | null;
  onEditProfile: () => void;
}) {
  const missing = completenessSentence(
    profileCompleteness(user, profile).items,
  );

  return (
    <header className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <Avatar
          name={user.name ?? user.email}
          image={avatarUrl ?? user.image}
          className="size-16 text-xl sm:size-20 sm:text-2xl"
        />
        <div className="min-w-0">
          <h1 className="truncate text-headline sm:text-display">
            {user.name ?? "Mon profil"}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            <span>{PROFILE_TYPE_LABELS[profile.profileType]}</span>
            <span aria-hidden="true">·</span>
            <span>{SPECIALTY_LABELS[profile.specialty]}</span>
            {profile.city && (
              <>
                <span aria-hidden="true">·</span>
                <span>{profile.city}</span>
              </>
            )}
            {profile.rppsNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-primary tabular-nums">
                  {profile.verified && (
                    <CheckIcon aria-hidden="true" className="size-3.5" />
                  )}
                  RPPS {profile.rppsNumber}
                </span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-faint">
            Membre depuis {formatMemberSince(user.createdAt)}
            {missing && <> · {missing}</>}
          </p>
        </div>
      </div>

      <Button onClick={onEditProfile} className="w-full shrink-0 sm:w-auto">
        <PencilIcon className="size-4" />
        Modifier le profil
      </Button>
    </header>
  );
}
