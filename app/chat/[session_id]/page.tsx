import ChatPageClient from "../ChatPageClient";

export default async function ChatSessionPage({
  params,
}: {
  params: Promise<{ session_id: string }>;
}) {
  const { session_id } = await params;
  return <ChatPageClient initialSessionId={session_id} />;
}