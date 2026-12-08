"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PendingButton } from "@/components/molecules/pending-button";
import { ProfileForm } from "@/components/organisms/profile-form";
import {
  EMPTY_PROFILE_FORM,
  type ProfileFormData,
  profileToFormValues,
} from "@/lib/profile";
import {
  createProfile,
  mapProfileError,
  updateProfile,
} from "@/lib/profile-service";
import type { ApiProfile } from "@/lib/types/api";
import { ProfileFormPage } from "./profile-form-page";

/** What differs between the create and edit screens. */
const MODES = {
  create: {
    backHref: "/",
    backLabel: "Retour à l'accueil",
    title: "Créez votre profil professionnel",
    subtitle:
      "Renseignez votre spécialité et votre type de pratique pour publier des annonces et candidater.",
    submitLabel: "Créer mon profil",
    pendingLabel: "Création du profil…",
    /** The confirmation banner lives on /profile, so the outcome travels in the URL. */
    successQuery: "created=1",
  },
  edit: {
    backHref: "/profile",
    backLabel: "Retour au profil",
    title: "Modifier le profil",
    subtitle:
      "Mettez à jour vos informations professionnelles. Les changements seront visibles après enregistrement.",
    submitLabel: "Enregistrer les modifications",
    pendingLabel: "Enregistrement…",
    successQuery: "saved=1",
  },
} as const;

/** A union rather than an optional `profile`, so `edit` always has its id. */
type Props = { mode: "create" } | { mode: "edit"; profile: ApiProfile };

/**
 * Orchestrator for both /profile/create and /profile/edit. The server page has
 * already read the profile to decide which route is reachable, so it is passed
 * in rather than fetched here. The submit pair lives in the header and targets
 * the form by id, so the pending state is owned here.
 */
export function ProfileFormContainer(props: Props) {
  const router = useRouter();
  const { mode } = props;
  const copy = MODES[mode];
  const [pending, setPending] = useState(false);

  async function handleSubmit(
    payload: ProfileFormData,
  ): Promise<string | undefined> {
    setPending(true);
    try {
      if (props.mode === "edit") {
        await updateProfile(props.profile.id, payload);
      } else {
        await createProfile(payload);
      }
      router.replace(`/profile?${copy.successQuery}`);
      return undefined;
    } catch (err) {
      return mapProfileError(err);
    } finally {
      setPending(false);
    }
  }

  const initialValues =
    props.mode === "edit"
      ? profileToFormValues(props.profile)
      : EMPTY_PROFILE_FORM;

  return (
    <ProfileFormPage
      backLabel={copy.backLabel}
      backHref={copy.backHref}
      title={copy.title}
      subtitle={copy.subtitle}
      actions={
        <>
          <Link
            href={copy.backHref}
            replace
            className="px-4 py-2.5 text-sm text-muted transition-colors hover:text-foreground"
          >
            Annuler
          </Link>
          <PendingButton
            type="submit"
            form="profile-edit-form"
            pending={pending}
            idleLabel={copy.submitLabel}
            pendingLabel={copy.pendingLabel}
          />
        </>
      }
    >
      <ProfileForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        rppsLocked={mode === "edit"}
      />
    </ProfileFormPage>
  );
}
