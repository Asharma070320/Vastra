import React, { useMemo } from 'react';
import PersonList from '../../components/PersonList';
import { karigarSummary } from '../../production/jobs';
import { useProduction } from '../../production/store';

type Props = {
  title: string;
  onBack: () => void;
  onSelect: (karigarId: string) => void;
  onAdd: () => void;
};

/** Searchable karigar list. Used to browse karigars and to pick one. */
export default function KarigarPicker({
  title,
  onBack,
  onSelect,
  onAdd,
}: Props) {
  const { karigars, jobs, ready } = useProduction();
  const items = useMemo(
    () =>
      karigars.map(k => {
        const { holding } = karigarSummary(jobs, k.id);
        return {
          id: k.id,
          name: k.name,
          sub: [k.skill, holding > 0 ? `${holding} pcs held` : '']
            .filter(Boolean)
            .join(' · '),
        };
      }),
    [karigars, jobs],
  );

  return (
    <PersonList
      title={title}
      onBack={onBack}
      items={items}
      ready={ready}
      noun="karigar"
      searchPlaceholder="Search by name or skill"
      onSelect={onSelect}
      onAdd={onAdd}
    />
  );
}
