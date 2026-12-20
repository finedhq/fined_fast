export function isAdminUser(user) {
  if (!user) return false;
  const roles = user["https://fined.com/roles"] || user["https://myfined.com/roles"] || [];
  return roles.includes("Admin");
}

// Auth0 role "Outreach": may use the WinterArc call list and nothing else in admin
export const OUTREACH_HOME = "/admin/winterarc/calls";
// Admin pages Outreach may open; every other admin tab shows ADMIN_ONLY
export const OUTREACH_PAGES = [OUTREACH_HOME, "/admin/winterarc/people"];
export const ADMIN_ONLY = "Admin access required";
export function isOutreachUser(user) {
  if (!user || isAdminUser(user)) return false;
  const roles = user["https://fined.com/roles"] || user["https://myfined.com/roles"] || [];
  return roles.includes("Outreach");
}
