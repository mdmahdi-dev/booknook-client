/** Keep post-auth redirects on this site and avoid protocol-relative URLs. */
export function getSafeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  if (value.startsWith("/\\")) {
    return "/";
  }

  return value;
}
