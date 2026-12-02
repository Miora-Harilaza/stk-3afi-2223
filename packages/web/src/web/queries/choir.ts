import { orpc } from "../lib/api";
export const publicEvents = () => orpc.publicSite.events.queryOptions();
export const publicMembers = () => orpc.publicSite.members.queryOptions();
export const sendContact = () => orpc.publicSite.contact.mutationOptions();
export const adminData = (enabled: boolean) =>
  orpc.management.snapshot.queryOptions({ enabled, retry: false });
