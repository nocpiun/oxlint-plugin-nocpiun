export function Login({ config, isOidc }: { config: object | null, isOidc: boolean }) {
  return (
    <section>
      <header>
        {
          isOidc
          ? (
            <p>OIDC</p>
          )
          : (
            <p>Login</p>
          )
        }
      </header>
      <main>
        {
          config === null
          ? (
            <div>Loading</div>
          )
          : isOidc
          ? (
            <div>SSO</div>
          )
          : (
            <form />
          )
        }
      </main>
    </section>
  );
}
