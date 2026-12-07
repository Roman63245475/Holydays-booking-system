import { Role } from "@/api/Api.ts";

// display names of the roles. an explicit table instead of the reverse enum lookup Role[role]: the production build
// (bun build --splitting) inlines enum members like Role.Accountant as numbers and can then leave the Role object
// out of a lazily loaded chunk, so Role[role] crashed the user details page with "H is not defined"
const ROLE_NAMES: Record<Role, string> = {
    [Role.User]: "User",
    [Role.Accountant]: "Accountant",
    [Role.Admin]: "Admin",
};

export function roleName(role: Role | null | undefined): string {
    return role != null ? ROLE_NAMES[role] ?? "—" : "—";
}
