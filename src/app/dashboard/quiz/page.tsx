import { redirect } from "next/navigation";

type DashboardQuizPageProps = {
  searchParams: Promise<{ topic?: string }>;
};

/** Old address of the quiz creation page, kept for saved links. */
export default async function DashboardQuizPage({ searchParams }: DashboardQuizPageProps) {
  const { topic } = await searchParams;
  redirect(typeof topic === "string" && topic ? `/quiz?topic=${encodeURIComponent(topic)}` : "/quiz");
}
