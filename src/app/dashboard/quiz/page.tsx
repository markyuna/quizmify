import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import QuizCreation from "@/components/QuizCreation";
import { getAuthSession } from "@/lib/nextauth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("PageMeta");
  return {
    title: t("createQuiz.title"),
  };
}

interface QuizPageProps {
  searchParams: {
    topic?: string;
  };
}

export default async function QuizPage({ searchParams }: QuizPageProps) {
  const session = await getAuthSession();

  if (!session?.user) {
    redirect("/");
  }

  const topicParam =
    searchParams.topic &&
    searchParams.topic !== "undefined" &&
    searchParams.topic !== "null"
      ? searchParams.topic
      : "";

  return <QuizCreation topicParam={topicParam} isGuest={false} />;
}