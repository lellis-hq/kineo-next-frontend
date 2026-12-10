import type { ReactNode } from "react";
import { Button } from "@/components/atoms/button";
import { CheckIcon } from "@/components/atoms/icons";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { AvatarUpload } from "@/components/organisms/avatar-upload";
import { CvUpload } from "@/components/organisms/cv-upload";
import { DeleteAccountSection } from "@/components/organisms/delete-account-section";
import { ProfileIdentity } from "@/components/organisms/profile-identity";
import { UserInfoFields } from "@/components/organisms/user-info-fields";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import { SITE_GUTTERS } from "@/lib/layout";
import {
  AVAILABILITY_STATUS_LABELS,
  CLINICAL_ACT_LABELS,
  completenessSentence,
  formatMemberSince,
  PROFILE_TYPE_LABELS,
  profileCompleteness,
  SPECIALTY_LABELS,
} from "@/lib/profile";
import type { ApiProfile, ApiStoredFile, ApiUser } from "@/lib/types/api";

/** Which success banner the redirect from the edit form left behind. */
export type ProfileFeedback = "created" | "saved" | null;

/** A section of the profile page: a card with its title and purpose. */
function ProfileSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      className="flex scroll-mt-24 flex-col gap-4 rounded-xl border border-border bg-surface p-6"
    >
      <header className="flex flex-col gap-1">
        <h2 id={id ? `${id}-title` : undefined} className="text-headline-md">
          {title}
        </h2>
        {description && <p className="text-sm text-muted">{description}</p>}
      </header>
      {children}
    </section>
  );
}

/** One tonal tile: a quiet label over its value. */
function FactTile({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-xl border border-border bg-surface p-5 ${className ?? ""}`}
    >
      <span className="text-label-sm tracking-wider text-muted uppercase">
        {label}
      </span>
      <span className="text-title-md text-foreground">{children}</span>
    </div>
  );
}

/** One labelled fact of the contact card. */
function ContactFact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-label-sm text-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right text-sm text-foreground">
        {children}
      </dd>
    </div>
  );
}

/**
 * The /profile screen: the member's identity, the availability tiles, the
 * presentation and technical environment, the supporting documents and
 * contact facts, then the account blocks. Markup only; the writes live in
 * `ProfileContainer`.
 */
export function ProfileView({
  profile,
  user,
  files,
  feedback,
  onEditProfile,
  onUpdateInfo,
  onChangeEmail,
  onDeleteAccount,
}: {
  profile: ApiProfile;
  user: ApiUser;
  files: ApiStoredFile[];
  feedback: ProfileFeedback;
  onEditProfile: () => void;
  onUpdateInfo: (values: {
    name: string;
    image: string | null;
  }) => Promise<string>;
  onChangeEmail: (email: string) => Promise<string>;
  onDeleteAccount: () => Promise<void>;
}) {
  const avatar = files.find((file) => file.kind === "AVATAR") ?? null;
  const cv = files.find((file) => file.kind === "CV") ?? null;
  const clinicalActLabels = (profile.clinicalActs ?? []).map(
    (act) => CLINICAL_ACT_LABELS[act],
  );
  const availability = profile.availabilityStatus
    ? AVAILABILITY_STATUS_LABELS[profile.availabilityStatus]
    : AVAILABILITY_STATUS_LABELS.AVAILABLE;
  const missing = completenessSentence(
    profileCompleteness(user, profile).items,
  );

  return (
    <div
      className={`mx-auto flex w-full max-w-5xl flex-col gap-8 py-8 sm:py-12 ${SITE_GUTTERS}`}
    >
      <ProfileIdentity
        user={user}
        profile={profile}
        avatarUrl={avatar ? fileUrl(avatar.id) : null}
        onEditProfile={onEditProfile}
      />

      {feedback === "created" && (
        <InlineAlert tone="success" as="div">
          <span className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            Votre profil a été créé avec succès.
            <Button href="/" className="shrink-0">
              Aller à mon tableau de bord
            </Button>
          </span>
        </InlineAlert>
      )}
      {feedback === "saved" && (
        <InlineAlert tone="success">
          Vos modifications ont été enregistrées.
        </InlineAlert>
      )}

      <section
        aria-label="Disponibilités"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <FactTile label="Disponibilité">{availability}</FactTile>
        <FactTile label="À partir du">
          {profile.availableFrom
            ? formatDate(profile.availableFrom.slice(0, 10))
            : "Dès maintenant"}
        </FactTile>
        <FactTile label="Rayon · Rétrocession">
          {profile.radiusKm != null ? `${profile.radiusKm} km` : "Rayon libre"}
          {" · "}
          {profile.minRetrocession != null
            ? `${profile.minRetrocession} %`
            : "Taux libre"}
        </FactTile>
      </section>

      {(profile.bio || clinicalActLabels.length > 0) && (
        <ProfileSection title="Présentation">
          {profile.bio && (
            <p className="max-w-prose text-pretty text-sm leading-relaxed text-muted">
              {profile.bio}
            </p>
          )}
          {clinicalActLabels.length > 0 && (
            <p className="text-xs text-foreground">
              {clinicalActLabels.join(" · ")}
            </p>
          )}
        </ProfileSection>
      )}

      {((profile.software ?? []).length > 0 ||
        (profile.imagingEquipment ?? []).length > 0) && (
        <ProfileSection title="Environnement technique">
          <dl className="grid gap-4 sm:grid-cols-2">
            {(profile.software ?? []).length > 0 && (
              <div className="flex flex-col gap-1">
                <dt className="text-label-sm text-muted">
                  Logiciels de gestion
                </dt>
                <dd className="text-sm text-foreground">
                  {(profile.software ?? []).join(" · ")}
                </dd>
              </div>
            )}
            {(profile.imagingEquipment ?? []).length > 0 && (
              <div className="flex flex-col gap-1">
                <dt className="text-label-sm text-muted">
                  Imagerie &amp; empreinte
                </dt>
                <dd className="text-sm text-foreground">
                  {(profile.imagingEquipment ?? []).join(" · ")}
                </dd>
              </div>
            )}
          </dl>
        </ProfileSection>
      )}

      <section
        aria-label="Justificatifs et coordonnées"
        className="grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
          <h2 className="text-label-sm tracking-wider text-muted uppercase">
            Justificatifs vérifiés
          </h2>
          <ul className="flex flex-col gap-3 text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="text-muted">N° RPPS</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-foreground tabular-nums">
                {profile.verified && (
                  <CheckIcon
                    aria-hidden="true"
                    className="size-3.5 text-primary"
                  />
                )}
                {profile.rppsNumber ?? "Non renseigné"}
              </span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="text-muted">Photo de profil</span>
              <span className="text-foreground">
                {avatar ? "Ajoutée" : "Absente"}
              </span>
            </li>
            <li className="flex items-center justify-between gap-3">
              <span className="text-muted">CV</span>
              <span className="min-w-0 truncate text-foreground">
                {cv?.originalName ?? "Absent"}
              </span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6">
          <h2 className="text-label-sm tracking-wider text-muted uppercase">
            Coordonnées
          </h2>
          <dl className="flex flex-col gap-4">
            <ContactFact label="E-mail">{user.email}</ContactFact>
            <ContactFact label="Téléphone">
              {profile.phone ?? (
                <span className="text-muted">Non renseigné</span>
              )}
            </ContactFact>
            <ContactFact label="Ville principale">
              {profile.city ?? (
                <span className="text-muted">Non renseignée</span>
              )}
            </ContactFact>
            <ContactFact label="Profil professionnel">
              {PROFILE_TYPE_LABELS[profile.profileType]} ·{" "}
              {SPECIALTY_LABELS[profile.specialty]}
            </ContactFact>
            <ContactFact label="Annuaire public">
              {profile.isPublic ? "Visible" : "Masqué"}
            </ContactFact>
          </dl>
        </div>
      </section>

      <ProfileSection
        id="compte"
        title="Compte"
        description="Votre nom et l'adresse e-mail de connexion."
      >
        <p className="text-xs text-muted">
          Membre depuis {formatMemberSince(user.createdAt)}
          {missing && <> · {missing}</>}
        </p>
        <UserInfoFields
          user={user}
          onUpdateInfo={onUpdateInfo}
          onChangeEmail={onChangeEmail}
        />
      </ProfileSection>

      <ProfileSection
        id="documents"
        title="Photos et CV"
        description="Votre photo et le CV que les cabinets peuvent consulter."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-surface-2 p-5">
            <AvatarUpload initial={avatar} name={user.name ?? user.email} />
          </div>
          <div className="rounded-xl bg-surface-2 p-5">
            <CvUpload initial={cv} />
          </div>
        </div>
      </ProfileSection>

      <section
        id="suppression"
        aria-label="Zone sensible"
        className="scroll-mt-24"
      >
        <DeleteAccountSection onDeleteAccount={onDeleteAccount} />
      </section>
    </div>
  );
}
