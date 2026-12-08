"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import { InlineAlert } from "@/components/molecules/inline-alert";
import { AvatarUpload } from "@/components/organisms/avatar-upload";
import { CvUpload } from "@/components/organisms/cv-upload";
import { DeleteAccountSection } from "@/components/organisms/delete-account-section";
import { ProfileIdentity } from "@/components/organisms/profile-identity";
import { UserInfoFields } from "@/components/organisms/user-info-fields";
import { fileUrl } from "@/lib/files";
import { formatDate } from "@/lib/format";
import {
  AVAILABILITY_STATUS_LABELS,
  CLINICAL_ACT_LABELS,
  PROFILE_TYPE_LABELS,
  SPECIALTY_LABELS,
} from "@/lib/profile";
import type { ApiProfile, ApiStoredFile, ApiUser } from "@/lib/types/api";

/** Which success banner the redirect from the edit form left behind. */
export type ProfileFeedback = "created" | "saved" | null;

/** A panel section's quiet, uppercase heading. */
function AsideSection({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label-sm uppercase tracking-wider text-muted">
        {label}
      </h2>
      {children}
    </section>
  );
}

/** One labelled fact of the aside panel: the label above the value. */
function AsideFact({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-sm text-foreground">{children}</dd>
    </div>
  );
}

/** A right-column block: its heading and purpose, then the content. */
function EditorialSection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-24 flex-col gap-4"
    >
      <header>
        <h2 id={`${id}-title`} className="text-headline-md">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-muted">{description}</p>
        )}
      </header>
      {children}
    </section>
  );
}

/**
 * The /profile screen: the member on top of a hairline, the facts gathered in
 * one side panel, the living content — account, photo and CV, account
 * deletion — flowing in the wider editorial column. Markup only; the writes
 * live in `ProfileContainer`.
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

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <ProfileIdentity
        user={user}
        profile={profile}
        avatarUrl={avatar ? fileUrl(avatar.id) : null}
        onEditProfile={onEditProfile}
      />

      {feedback === "created" && (
        <InlineAlert tone="success" as="div" className="mt-6">
          <span className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            Votre profil a été créé avec succès.
            <Button href="/" className="shrink-0">
              Aller à mon tableau de bord
            </Button>
          </span>
        </InlineAlert>
      )}
      {feedback === "saved" && (
        <InlineAlert tone="success" className="mt-6">
          Vos modifications ont été enregistrées.
        </InlineAlert>
      )}

      <div className="mt-8 grid items-stretch gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <Card className="flex h-full flex-col gap-8 p-6 sm:p-8">
            <AsideSection label="Coordonnées">
              <dl className="flex flex-col gap-4">
                <AsideFact label="E-mail">{user.email}</AsideFact>
                <AsideFact label="Téléphone">
                  {profile.phone ?? (
                    <span className="text-muted">Non renseigné</span>
                  )}
                </AsideFact>
              </dl>
            </AsideSection>

            <div className="h-px bg-border" aria-hidden="true" />

            <AsideSection label="Profil professionnel">
              <dl className="flex flex-col gap-4">
                <AsideFact label="Type de pratique">
                  {PROFILE_TYPE_LABELS[profile.profileType]}
                </AsideFact>
                <AsideFact label="Spécialité">
                  {SPECIALTY_LABELS[profile.specialty]}
                </AsideFact>
                <AsideFact label="Ville principale">
                  {profile.city ?? (
                    <span className="text-muted">Non renseignée</span>
                  )}
                </AsideFact>
              </dl>
            </AsideSection>

            <div className="h-px bg-border" aria-hidden="true" />

            <AsideSection label="Disponibilité">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-muted">Remplacements</span>
                {profile.availabilityStatus === "AVAILABLE" ? (
                  <span className="inline-flex items-center gap-1.5 text-label-sm text-primary">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary"
                    />
                    {AVAILABILITY_STATUS_LABELS.AVAILABLE}
                  </span>
                ) : profile.availabilityStatus === "SOON" ? (
                  <span className="inline-flex items-center gap-1.5 text-label-sm text-foreground">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-warning"
                    />
                    {AVAILABILITY_STATUS_LABELS.SOON}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-label-sm text-muted">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-border-strong"
                    />
                    {profile.availabilityStatus
                      ? AVAILABILITY_STATUS_LABELS[profile.availabilityStatus]
                      : AVAILABILITY_STATUS_LABELS.AVAILABLE}
                  </span>
                )}
              </div>
              {(profile.availableFrom ||
                profile.radiusKm !== null ||
                profile.minRetrocession !== null) && (
                <dl className="flex flex-col gap-4">
                  {profile.availableFrom && (
                    <AsideFact label="Disponible à partir du">
                      {formatDate(profile.availableFrom.slice(0, 10))}
                    </AsideFact>
                  )}
                  {profile.radiusKm != null && (
                    <AsideFact label="Rayon de déplacement">
                      {profile.radiusKm} km
                    </AsideFact>
                  )}
                  {profile.minRetrocession != null && (
                    <AsideFact label="Rétrocession minimale">
                      {profile.minRetrocession}&nbsp;%
                    </AsideFact>
                  )}
                </dl>
              )}
            </AsideSection>

            <div className="h-px bg-border" aria-hidden="true" />

            <AsideSection label="Visibilité">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs text-muted">Annuaire public</span>
                {profile.isPublic ? (
                  <span className="inline-flex items-center gap-1.5 text-label-sm text-primary">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary"
                    />
                    Visible
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-label-sm text-muted">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-border-strong"
                    />
                    Masqué
                  </span>
                )}
              </div>
            </AsideSection>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-col gap-10 lg:col-span-8">
          {(profile.bio || clinicalActLabels.length > 0) && (
            <>
              <EditorialSection id="presentation" title="Présentation">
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
              </EditorialSection>

              <div className="h-px bg-border" aria-hidden="true" />
            </>
          )}

          {((profile.software ?? []).length > 0 ||
            (profile.imagingEquipment ?? []).length > 0) && (
            <>
              <EditorialSection
                id="environnement"
                title="Environnement technique"
              >
                <dl className="grid gap-4 sm:grid-cols-2">
                  {(profile.software ?? []).length > 0 && (
                    <div className="flex flex-col gap-1">
                      <dt className="text-xs text-muted">
                        Logiciels de gestion
                      </dt>
                      <dd className="text-sm text-foreground">
                        {(profile.software ?? []).join(" · ")}
                      </dd>
                    </div>
                  )}
                  {(profile.imagingEquipment ?? []).length > 0 && (
                    <div className="flex flex-col gap-1">
                      <dt className="text-xs text-muted">
                        Imagerie &amp; empreinte
                      </dt>
                      <dd className="text-sm text-foreground">
                        {(profile.imagingEquipment ?? []).join(" · ")}
                      </dd>
                    </div>
                  )}
                </dl>
              </EditorialSection>

              <div className="h-px bg-border" aria-hidden="true" />
            </>
          )}

          <EditorialSection
            id="compte"
            title="Compte"
            description="Votre nom et l'adresse e-mail de connexion."
          >
            <UserInfoFields
              user={user}
              onUpdateInfo={onUpdateInfo}
              onChangeEmail={onChangeEmail}
            />
          </EditorialSection>

          <div className="h-px bg-border" aria-hidden="true" />

          <EditorialSection
            id="documents"
            title="Photos et CV"
            description="Votre photo et le CV que les cabinets peuvent consulter."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Card className="p-5">
                <AvatarUpload initial={avatar} name={user.name ?? user.email} />
              </Card>
              <Card className="p-5">
                <CvUpload initial={cv} />
              </Card>
            </div>
          </EditorialSection>

          <div className="h-px bg-border" aria-hidden="true" />

          <section
            id="suppression"
            aria-label="Zone sensible"
            className="scroll-mt-24"
          >
            <DeleteAccountSection onDeleteAccount={onDeleteAccount} />
          </section>
        </div>
      </div>
    </div>
  );
}
