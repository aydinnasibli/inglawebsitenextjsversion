import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EntryForm } from "@/components/admin/entry-form";
import { getAdmin } from "@/lib/admin/auth";
import { getCollection } from "@/lib/admin/collections";
import { defaultValues } from "@/lib/admin/fields";
import { referenceOptions } from "@/lib/admin/queries";

interface Props {
    params: Promise<{ collection: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    if (!(await getAdmin())) return { title: "İdarəetmə paneli" };
    const { collection } = await params;
    const c = getCollection(collection);
    return { title: c ? `Yeni ${c.singular}` : "Tapılmadı" };
}

export default async function NewEntryPage({ params }: Props) {
    if (!(await getAdmin())) return null;
    const { collection: key } = await params;
    const collection = getCollection(key);
    if (!collection) notFound();

    const options = await referenceOptions(collection.fields);

    return (
        <EntryForm
            collectionKey={collection.key}
            id={null}
            initialValues={defaultValues(collection.fields)}
            referenceOptions={options}
            updatedAt={null}
        />
    );
}
