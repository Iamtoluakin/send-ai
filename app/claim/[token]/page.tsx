import { auth } from "@/auth";
import { ClaimClient } from "./ClaimClient";

export default async function ClaimPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await auth();

  return (
    <ClaimClient
      token={token}
      signedInEmail={session?.user?.email ?? null}
    />
  );
}
