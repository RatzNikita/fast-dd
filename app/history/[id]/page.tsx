import { EntryEditor } from "@/components/entry-editor";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EntryPage({ params }: Props) {
  const { id } = await params;

  return (
    <section className="grid">
      <h1>Редактирование записи</h1>
      <EntryEditor id={id} />
    </section>
  );
}

