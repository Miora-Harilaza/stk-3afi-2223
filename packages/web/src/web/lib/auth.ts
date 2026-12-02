import { createAuthClient } from "better-auth/react";
import { managedAuthClient } from "@runablehq/managed-auth/client";
const issuer = import.meta.env.VITE_RUNABLE_AUTH_ISSUER;
const applicationId = import.meta.env.VITE_APPLICATION_ID;
export const googleAvailable = Boolean(issuer && applicationId);
export const authClient = createAuthClient({
  plugins: [
    managedAuthClient({
      issuer: issuer || location.origin,
      applicationId: applicationId || "unconfigured",
    }),
  ],
});
