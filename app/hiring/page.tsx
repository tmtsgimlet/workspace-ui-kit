import { BusinessApp } from "@/components/business/BusinessApp";
import { loadBusinessData } from "@/lib/google/load-business-data";
import {
  getSheetsConnectionMode,
  isSheetsConfigured,
} from "@/lib/google/sheets-provider";

export default async function HiringPage() {
  const { data, source, syncWarning } = await loadBusinessData();

  return (
    <BusinessApp
      initialData={data}
      initialSource={source}
      initialSyncWarning={syncWarning}
      sheetsConfigured={isSheetsConfigured()}
      connectionMode={getSheetsConnectionMode()}
    />
  );
}
