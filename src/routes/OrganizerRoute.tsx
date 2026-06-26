import { RoleRoute } from "./RoleRoute";

/** Organizer area allows ORGANIZER and STAFF (staff can manage anything). */
export function OrganizerRoute() {
  return <RoleRoute allow={["ORGANIZER", "STAFF"]} />;
}
