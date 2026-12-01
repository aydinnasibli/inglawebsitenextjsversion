import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";

import { EntryForm } from "@/components/admin/entry-form";
import { getAdmin } from "@/lib/admin/auth";
import { getCollection } from "@/lib/admin/collections";
import { toFormValues } from "@/lib/admin/fields";
import { getEntry, referenceOptions } from "@/lib/admin/queries";

interface Props {
    params: Promise<{ collection: string; id: string }>;
}

async function load(params: Props["params"]) {
    const { collection: key, id } = await params;
    const collection = getCollection(key);
    if (!collection || !z.uuid().safeParse(id).success) return null;
    const row = await getEntry(collection, id);
    return row ? { collection, row, id } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    if (!(await getAdmin())) return { title: "İdarəetmə paneli" };
    const data = await load(params);
    if (!data) return { title: "Tapılmadı" };
    const title = data.row[data.collection.titleField];
    if (typeof title === "string" && title) return { title };
    // Singulars are stored lowercase; capitalize when one stands alone as the title.
    const { singular } = data.collection;
    return { title: singular.slice(0, 1).toLocaleUpperCase("az") + singular.slice(1) };
}

export default async function EditEntryPage({ params }: Props) {
    if (!(await getAdmin())) return null;
    const data = await load(params);
    if (!data) notFound();
    const { collection, row, id } = data;

    const options = await referenceOptions(collection.fields);
    const slug = typeof row.slug === "string" ? row.slug : null;
    const isActive = row.isActive !== false;

    return (
        <EntryForm
            key={(row.updatedAt as Date).toISOString()}
            collectionKey={collection.key}
            id={id}
            initialValues={toFormValues(collection.fields, row)}
            referenceOptions={options}
            updatedAt={(row.updatedAt as Date).toISOString()}
            publicUrl={collection.publicPath && slug && isActive ? `${collection.publicPath}${slug}` : undefined}
        />
    );
}
