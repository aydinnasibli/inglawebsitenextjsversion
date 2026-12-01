"use client";

import { useEffect, useRef, useState } from "react";

import type { FormValues } from "@/lib/admin/fields";

interface Draft {
    values: FormValues;
    savedAt: number;
}

const PREFIX = "ingla-admin-draft:";

/**
 * Keeps a copy of unsaved form edits in this browser's localStorage, so work
 * survives a crash, a closed tab, a dropped connection or a deploy in the
 * middle of editing. The copy is removed once the entry saves.
 */
export function useDraft(key: string, values: FormValues, dirty: boolean) {
    const storageKey = PREFIX + key;
    // Read once on mount. localStorage doesn't exist on the server, so this
    // can't be a useState initializer without a hydration mismatch.
    const [draft, setDraft] = useState<Draft | null>(null);
    const loaded = useRef(false);

    useEffect(() => {
        if (loaded.current) return;
        loaded.current = true;
        try {
            const raw = window.localStorage.getItem(storageKey);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only storage after hydration
            if (raw) setDraft(JSON.parse(raw) as Draft);
        } catch {
            // unreadable draft: ignore
        }
    }, [storageKey]);

    useEffect(() => {
        if (!dirty) return;
        const timer = window.setTimeout(() => {
            try {
                window.localStorage.setItem(storageKey, JSON.stringify({ values, savedAt: Date.now() } satisfies Draft));
            } catch {
                // storage full or blocked: the form still works, just without a backup
            }
        }, 600);
        return () => window.clearTimeout(timer);
    }, [storageKey, values, dirty]);

    const clear = () => {
        setDraft(null);
        try {
            window.localStorage.removeItem(storageKey);
        } catch {
            // ignore
        }
    };

    return { draft, clear };
}
