import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ApiError } from "./api-client";
import { classifyError } from "./api-errors";
import { signinPath } from "./signin-return";

/**
 * Runs a read that requires a member; an expired session goes to `/signin`,
 * carrying the current view so the sign-in can bring the reader back. The
 * proxy only checks that a cookie is present, so this is where validity is
 * learnt. Other failures propagate.
 */
async function redirectToSignIn(): Promise<never> {
  redirect(signinPath((await headers()).get("x-kineo-path")));
}

export async function requireMember<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (classifyError(error) === "session") {
      await redirectToSignIn();
    }
    throw error;
  }
}

/**
 * As `requireMember`, and an absent row renders the 404 page. 403 is folded in:
 * some endpoints answer "not yours" with 403, others with 404, and a 404 also
 * avoids confirming the id exists. The session check runs first, so a
 * signed-out reader learns nothing about the id.
 */
export async function requireExisting<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (classifyError(error) === "session") {
      await redirectToSignIn();
    }
    if (
      error instanceof ApiError &&
      (error.status === 403 || error.status === 404)
    ) {
      notFound();
    }
    throw error;
  }
}
