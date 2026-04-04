import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { notFound } from "next/navigation";

import NotesClient from "@/app/notes/Notes.client";
import { fetchNotes } from "@/lib/api";
import type { NoteTag } from "@/types/note";

const NOTE_TAGS: NoteTag[] = [
  "Todo",
  "Work",
  "Personal",
  "Meeting",
  "Shopping",
];

interface NotesFilterPageProps {
  params: Promise<{
    slug: string[];
  }>;
}

const isNoteTag = (value: string): value is NoteTag =>
  NOTE_TAGS.includes(value as NoteTag);

export default async function NotesFilterPage({
  params,
}: NotesFilterPageProps) {
  const { slug } = await params;

  if (slug.length !== 1) {
    notFound();
  }

  const [selectedFilter] = slug;
  let selectedTag: NoteTag | undefined;

  if (selectedFilter !== "all") {
    if (!isNoteTag(selectedFilter)) {
      notFound();
    }

    selectedTag = selectedFilter;
  }

  const queryClient = new QueryClient();
  const notesQueryKey = ["notes", "", 1, selectedTag ?? "all"];

  await queryClient.prefetchQuery({
    queryKey: notesQueryKey,
    queryFn: () => fetchNotes("", 1, selectedTag),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient key={selectedTag ?? "all"} tag={selectedTag} />
    </HydrationBoundary>
  );
}
