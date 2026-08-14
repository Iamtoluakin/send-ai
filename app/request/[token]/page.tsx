import { auth } from "@/auth";
import { RequestClient } from "./RequestClient";

export default async function PaymentRequestPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const session = await auth();

  return (
    <RequestClient
      token={token}
      signedInEmail={session?.user?.email ?? null}
    />
  );
}
