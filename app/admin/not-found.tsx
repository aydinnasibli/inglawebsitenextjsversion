import Link from "next/link";

export default function AdminNotFound() {
    return (
        <main id="main-content" tabIndex={-1} className="grid min-h-dvh grow place-items-center bg-slate-50 px-4 py-12">
            <div className="text-center">
                <p className="text-sm font-bold uppercase tracking-widest text-slate-500">404</p>
                <h1 className="mt-2 text-2xl font-bold text-slate-900">Tapılmadı</h1>
                <p className="mt-2 text-slate-600">Belə məzmun növü və ya qeyd mövcud deyil.</p>
                <Link
                    href="/admin"
                    className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-slate-900 px-5 font-semibold text-white hover:bg-slate-800"
                >
                    Ümumi baxışa qayıt
                </Link>
            </div>
        </main>
    );
}
