import { PageTitle } from '@/components/layout/page-title';
import { MascotBehindCard } from '@/components/ui/mascot';
import { PageHeading } from '@/components/ui/typography';

import { DataNotice } from '../components/data-notice';

// « Tes données » : ce qu'on garde, qui le voit, combien de temps, tes droits
export function PrivacyPage() {
  return (
    <div className="max-w-[62ch]">
      <PageTitle>Tes données</PageTitle>
      {/* le renard dépasse du trait sous le titre */}
      <MascotBehindCard
        pose="reflechit"
        size="compact"
        heading={<PageHeading>Tes données</PageHeading>}
      >
        <div className="border-t border-line-2 pt-1">
          <DataNotice titled={false} />
        </div>
      </MascotBehindCard>
    </div>
  );
}

export const Component = PrivacyPage;
