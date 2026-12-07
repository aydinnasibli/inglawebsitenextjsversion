import type { Ref } from "react";

/**
 * Bot trap for the contact and registration forms. It is moved off-screen and
 * hidden from assistive tech, so people never fill it; bots that fill every
 * input do, and submitRegistration then drops the message quietly.
 */
export function HoneypotField({ inputRef }: { inputRef: Ref<HTMLInputElement> }) {
    return (
        <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <label>
                Leave this field empty
                <input ref={inputRef} type="text" name="ingla_hp" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
        </div>
    );
}
