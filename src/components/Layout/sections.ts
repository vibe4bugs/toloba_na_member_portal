export function inParticipate(pathname: string) {
  return (
    pathname === "/participate" ||
    pathname.startsWith("/surveys") ||
    pathname === "/hub" ||
    pathname.startsWith("/hub/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/hub-collections")
  );
}

export function inToloba(pathname: string) {
  return (
    pathname === "/toloba" ||
    pathname.startsWith("/my-jamaat") ||
    pathname.startsWith("/jamaats")
  );
}
