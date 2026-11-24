import { GiftIcon } from '@/components/ui/icons';

import { plural } from '../types';
import type { Today } from '../types';

// La récompense prévue par les parents : visible, avec les séances qui restent
export function RewardCard({ reward }: { reward: NonNullable<Today['reward']> }) {
  return (
    <div className="rounded-(--r-l) bg-fill-1 px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--line)]">
      <b className="font-head font-bold">
        <GiftIcon className="mr-1.5 inline-block size-5 align-[-4px] text-accent-text" />
        {reward.label}
      </b>
      <p className="text-muted">
        {reward.sessionsLeft > 0
          ? `Une récompense de tes parents, dans ${plural(reward.sessionsLeft, 'séance')}.`
          : 'Une récompense de tes parents : elle arrive au bilan de ta prochaine séance.'}
      </p>
    </div>
  );
}
