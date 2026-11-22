import { createFileRoute } from "@tanstack/react-router";
import { StudyPage } from '@/components/study';

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: 'Getting acquainted · ABChinese' },
    { name: 'description', content: 'Study Traditional Chinese with interactive dialogues, local word lookup, vocabulary flashcards, and grammar practice.' },
    { property: 'og:title', content: 'Getting acquainted · ABChinese' },
    { property: 'og:description', content: 'A first hello and a cup of tea. Your first Traditional Chinese lesson.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: StudyPage,
});
