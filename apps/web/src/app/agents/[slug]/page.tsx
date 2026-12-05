import { notFound } from "next/navigation";
import { AgentProductView } from "@/components/AgentProductView";
import { getAgentBySlug, VELOA_AGENTS } from "@/lib/agents-catalog";

export function generateStaticParams() {
  return VELOA_AGENTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = getAgentBySlug(slug);
  if (!agent) return { title: "ایجنت | ولوآ" };
  return {
    title: `${agent.nameFa} (${agent.platform}) | ولوآ (Veloa AI)`,
    description: agent.tagline,
  };
}

export default async function AgentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = getAgentBySlug(slug);
  if (!agent) notFound();
  return <AgentProductView agent={agent} />;
}
