import ImportForm from "@/components/import-form";

export default function ImportPage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Excel-Import</h1>
      <p className="mb-6 text-sm text-zinc-400">
        Importiere deine Logbook.xlsm Datei. Jedes Sheet wird als eine Seite
        verarbeitet (Zeilen 3-20, 23 Spalten im EASA-Format).
      </p>
      <ImportForm />
    </div>
  );
}
