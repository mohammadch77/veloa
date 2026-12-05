import { AgentProductView } from "@/components/AgentProductView";
import { getAgentBySlug } from "@/lib/agents-catalog";

export const metadata = {
  title: "ایجنت تدریس پریپلی (Veloa for Preply) | ولوآ",
  description:
    "ایجنت هوشمند مدرسان زبان در Preply؛ تحلیل رقبا، ساخت پروفایل ضد-رد، چت ایمن و همیار صوتی زنده سر کلاس.",
};

export default function PreplyAgentPage() {
  const preply = getAgentBySlug("preply")!;
  return <AgentProductView agent={preply} />;
}
