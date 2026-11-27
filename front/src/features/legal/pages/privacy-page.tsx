import { PageTitle } from '@/components/layout/page-title';

import { DataNotice } from '../components/data-notice';

// « Tes données » : ce qu'on garde, qui le voit, combien de temps, tes droits
export function PrivacyPage() {
  return (
    <div className="max-w-[62ch]">
      <PageTitle>Tes données</PageTitle>
      <DataNotice />
    </div>
  );
}

export const Component = PrivacyPage;
