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

    // Sensible starting values: "now" for publish dates, and the only choice
    // when a required reference has just one option (e.g. a single author).
    const initialValues = defaultValues(collection.fields);
    for (const field of collection.fields) {
        if (field.type === "datetime" && field.defaultNow) initialValues[field.name] = new Date().toISOString();
        if (field.type === "reference" && field.required && options[field.name]?.length === 1) {
            initialValues[field.name] = options[field.name][0].value;
        }
    }

    return (
        <EntryForm
            collectionKey={collection.key}
            id={null}
            initialValues={initialValues}
            referenceOptions={options}
            updatedAt={null}
        />
    );
}
