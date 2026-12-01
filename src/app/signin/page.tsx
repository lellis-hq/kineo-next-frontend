import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components/molecules/loading-state";
import { SignInContainer } from "@/components/templates/signin-container";

export const metadata: Metadata = {
  title: "Connexion — Kineo",
  description:
    "Connectez-vous à votre console Kineo pour candidater, publier vos annonces et suivre vos candidatures.",
};

/** The Suspense boundary is the route's only job left: returnTo is a search param. */
export default function SignInPage() {
  return (
    <Suspense fallback={<LoadingState className="min-h-dvh bg-background" />}>
      <SignInContainer />
    </Suspense>
  );
}
