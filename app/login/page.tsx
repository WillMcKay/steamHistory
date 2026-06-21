// Steam-only sign-in. The login endpoint is a GET redirect into Steam's
// OpenID flow; `callbackURL` is where the user lands after verification.
export default async function LoginPage(props: PageProps<"/login">) {
  const { redirect } = await props.searchParams;
  const callbackURL = typeof redirect === "string" ? redirect : "/settings";
  const href = `/api/auth/steam/login?callbackURL=${encodeURIComponent(callbackURL)}`;

  return (
    <main style={{ padding: 32, maxWidth: 360 }}>
      <h1>Sign in</h1>
      <p style={{ color: "#888" }}>
        Sign in with your Steam account to submit players to track.
      </p>
      <a
        href={href}
        style={{
          display: "inline-block",
          padding: "10px 16px",
          background: "#1b2838",
          color: "#fff",
          borderRadius: 4,
          textDecoration: "none",
        }}
      >
        Sign in through Steam
      </a>
    </main>
  );
}
