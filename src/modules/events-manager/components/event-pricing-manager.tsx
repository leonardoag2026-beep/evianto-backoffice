import React, { useState, useEffect, useCallback } from 'react';
import { css, cx } from '@emotion/css';
import { FaSave, FaDollarSign, FaTimes, FaPlus, FaChevronRight, FaChevronDown } from 'react-icons/fa';
import Label from '../../../shared/ui/label';
import { useUpdateSchedule, useSchedules } from '../hooks/events-manager.hooks';

interface EventPricingManagerProps {
  eventId: string;
  className?: string;
  style?: React.CSSProperties;
}

interface ZoneRule {
  id: string;
  selectedZones: string[];
  price: string;
  limitValue: string;
}

interface TicketTypeConfig {
  id: string;
  name: string;
  seatsPerTicket: number;
  rules: ZoneRule[];
}

let idCounter = 0;
const genId = () => `e_${++idCounter}_${Date.now()}`;

export const EventPricingManager: React.FC<EventPricingManagerProps> = ({
  eventId,
  className,
  style,
}) => {
  const { data: schedulesData } = useSchedules({ eventId, limit: 100 });
  const schedules = schedulesData?.schedules || [];

  const [selectedScheduleIds, setSelectedScheduleIds] = useState<string[]>([]);
  const [ticketTypes, setTicketTypes] = useState<Record<string, TicketTypeConfig[]>>({});
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());
  const updateSchedule = useUpdateSchedule();

  // Build nested ticket types with rules from flat API prices
  const buildFromApiPrices = useCallback((schedule: any): TicketTypeConfig[] => {
    if (!schedule.prices || schedule.prices.length === 0) {
      const defaultZone = schedule.location.seatingPlan?.zones?.[0] || '';
      return [{
        id: genId(),
        name: '',
        seatsPerTicket: 1,
        rules: defaultZone
          ? [{ id: genId(), selectedZones: [defaultZone], price: '0', limitValue: '' }]
          : [],
      }];
    }

    // Group flat prices by ticket type (name + seatsPerTicket)
    const groups: Record<string, {
      name: string;
      seatsPerTicket: number;
      zonePrices: Array<{ zone: string; price: number; limitValue: string }>;
    }> = {};

    for (const p of schedule.prices) {
      const key = `${p.name}|${p.seatsPerTicket || 1}`;
      if (!groups[key]) {
        groups[key] = { name: p.name, seatsPerTicket: p.seatsPerTicket || 1, zonePrices: [] };
      }
      groups[key].zonePrices.push({
        zone: p.zone,
        price: p.price,
        limitValue: (p as any).limitValue || '',
      });
    }

    // Within each ticket type, group zones that share the same price + limit into rules
    return Object.values(groups).map(g => {
      const ruleMap: Record<string, { price: string; limitValue: string; zones: string[] }> = {};
      for (const zp of g.zonePrices) {
        const rKey = `${zp.price}|${zp.limitValue}`;
        if (!ruleMap[rKey]) {
          ruleMap[rKey] = { price: String(zp.price), limitValue: zp.limitValue, zones: [] };
        }
        ruleMap[rKey].zones.push(zp.zone);
      }
      return {
        id: genId(),
        name: g.name,
        seatsPerTicket: g.seatsPerTicket,
        rules: Object.values(ruleMap).map(r => ({
          id: genId(),
          selectedZones: r.zones,
          price: r.price,
          limitValue: r.limitValue,
        })),
      };
    });
  }, []);

  // Initialize when schedules or selection changes
  useEffect(() => {
    const newData: Record<string, TicketTypeConfig[]> = {};
    selectedScheduleIds.forEach(sid => {
      const s = schedules.find(x => x.id === sid);
      if (s) newData[sid] = buildFromApiPrices(s);
    });
    setTicketTypes(newData);
  }, [selectedScheduleIds, schedules, buildFromApiPrices]);

  const handleScheduleSelection = (scheduleId: string) => {
    setSelectedScheduleIds(prev =>
      prev.includes(scheduleId)
        ? prev.filter(id => id !== scheduleId)
        : [...prev, scheduleId]
    );
  };

  const handleSelectAll = () => {
    if (selectedScheduleIds.length === schedules.length) {
      setSelectedScheduleIds([]);
    } else {
      setSelectedScheduleIds(schedules.map(s => s.id));
    }
  };

  // --- Ticket type CRUD ---
  const handleAddTicketType = (scheduleId: string) => {
    const schedule = schedules.find(s => s.id === scheduleId);
    const defaultZone = schedule?.location.seatingPlan?.zones?.[0] || '';
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: [
        ...(prev[scheduleId] || []),
        {
          id: genId(),
          name: '',
          seatsPerTicket: 1,
          rules: defaultZone
            ? [{ id: genId(), selectedZones: [defaultZone], price: '0', limitValue: '' }]
            : [],
        },
      ],
    }));
  };

  const handleRemoveTicketType = (scheduleId: string, ttIndex: number) => {
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: prev[scheduleId].filter((_, i) => i !== ttIndex),
    }));
  };

  const handleMoveTicketType = (scheduleId: string, fromIndex: number, toIndex: number) => {
    setTicketTypes(prev => {
      const list = [...prev[scheduleId]];
      if (fromIndex < 0 || fromIndex >= list.length || toIndex < 0 || toIndex >= list.length) return prev;
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      return { ...prev, [scheduleId]: list };
    });
  };

  const handleTTChange = (scheduleId: string, ttIndex: number, field: keyof TicketTypeConfig, value: any) => {
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: prev[scheduleId].map((tt, i) => (i === ttIndex ? { ...tt, [field]: value } : tt)),
    }));
  };

  // --- Rule CRUD ---
  const handleAddRule = (scheduleId: string, ttIndex: number) => {
    const schedule = schedules.find(s => s.id === scheduleId);
    const defaultZone = schedule?.location.seatingPlan?.zones?.[0] || '';
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: prev[scheduleId].map((tt, i) =>
        i === ttIndex
          ? {
              ...tt,
              rules: [...tt.rules, { id: genId(), selectedZones: defaultZone ? [defaultZone] : [], price: '0', limitValue: '' }],
            }
          : tt
      ),
    }));
  };

  const handleRemoveRule = (scheduleId: string, ttIndex: number, ruleIndex: number) => {
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: prev[scheduleId].map((tt, i) =>
        i === ttIndex
          ? { ...tt, rules: tt.rules.filter((_, ri) => ri !== ruleIndex) }
          : tt
      ),
    }));
  };

  const handleRuleChange = (
    scheduleId: string,
    ttIndex: number,
    ruleIndex: number,
    field: keyof ZoneRule,
    value: any
  ) => {
    setTicketTypes(prev => ({
      ...prev,
      [scheduleId]: prev[scheduleId].map((tt, i) =>
        i === ttIndex
          ? {
              ...tt,
              rules: tt.rules.map((r, ri) => (ri === ruleIndex ? { ...r, [field]: value } : r)),
            }
          : tt
      ),
    }));
  };

  const handleZoneToggle = (scheduleId: string, ttIndex: number, ruleIndex: number, zone: string) => {
    setTicketTypes(prev => {
      const tt = prev[scheduleId]?.[ttIndex];
      if (!tt) return prev;
      const rule = tt.rules[ruleIndex];
      if (!rule) return prev;
      const newZones = rule.selectedZones.includes(zone)
        ? rule.selectedZones.filter(z => z !== zone)
        : [...rule.selectedZones, zone];
      return {
        ...prev,
        [scheduleId]: prev[scheduleId].map((t, i) =>
          i === ttIndex
            ? {
                ...t,
                rules: t.rules.map((r, ri) => (ri === ruleIndex ? { ...r, selectedZones: newZones } : r)),
              }
            : t
        ),
      };
    });
  };

  const toggleRuleExpand = (ruleId: string) => {
    setExpandedRules(prev => {
      const next = new Set(prev);
      if (next.has(ruleId)) next.delete(ruleId);
      else next.add(ruleId);
      return next;
    });
  };

  // --- Save ---
  const handleSavePrices = async () => {
    try {
      for (const scheduleId of selectedScheduleIds) {
        const configs = ticketTypes[scheduleId] || [];
        if (configs.length === 0) {
          alert('Adicione pelo menos um tipo de ingresso para cada horário selecionado.');
          return;
        }
        for (const config of configs) {
          if (!config.name.trim()) {
            alert('Preencha o nome de todos os tipos de ingresso.');
            return;
          }
          if (config.rules.length === 0) {
            alert(`Adicione pelo menos uma regra de zonas para "${config.name}".`);
            return;
          }
          for (const rule of config.rules) {
            if (rule.selectedZones.length === 0) {
              alert(`Selecione pelo menos uma zona em cada regra de "${config.name}".`);
              return;
            }
            if (isNaN(parseFloat(rule.price)) || parseFloat(rule.price) < 0) {
              alert(`Preço inválido em uma das regras de "${config.name}".`);
              return;
            }
          }
        }
      }

      const promises = selectedScheduleIds.map(scheduleId => {
        const configs = ticketTypes[scheduleId];
        if (!configs) return null;

        return updateSchedule.mutateAsync({
          id: scheduleId,
          data: {
            ticketTypes: configs.map(config => ({
              name: config.name,
              seatsPerTicket: config.seatsPerTicket,
              zonePrices: config.rules.flatMap(rule =>
                rule.selectedZones.map(zone => ({
                  zone,
                  price: parseFloat(rule.price) || 0,
                  limitValue: rule.limitValue?.trim() || null,
                }))
              ),
            })),
          },
        });
      });

      await Promise.all(promises.filter(p => p !== null));
      alert('Preços salvos com sucesso!');
    } catch (error) {
      console.error('Error saving prices:', error);
      alert('Erro ao salvar preços. Tente novamente.');
    }
  };

  const canSave =
    selectedScheduleIds.length > 0 &&
    selectedScheduleIds.every(id => {
      const configs = ticketTypes[id] || [];
      return (
        configs.length > 0 &&
        configs.every(c =>
          c.name.trim() &&
          c.rules.length > 0 &&
          c.rules.every(r => r.selectedZones.length > 0 && !isNaN(parseFloat(r.price)) && parseFloat(r.price) >= 0)
        )
      );
    });

  return (
    <div className={cx(styles.container, className)} style={style}>
      <div className={styles.header}>
        <h3>
          <FaDollarSign /> Gerenciamento de Preços
        </h3>
        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSavePrices}
          disabled={!canSave || updateSchedule.isPending}
        >
          <FaSave /> {updateSchedule.isPending ? 'Salvando...' : 'Salvar Preços'}
        </button>
      </div>

      {schedules.length === 0 ? (
        <div className={styles.emptyState}>
          <p>Nenhum horário disponível. Crie horários primeiro para configurar preços.</p>
        </div>
      ) : (
        <>
          {/* Schedule Selection */}
          <div className={styles.scheduleSelection}>
            <div className={styles.selectionHeader}>
              <Label>Selecione os Horários</Label>
              <button type="button" className={styles.selectAllButton} onClick={handleSelectAll}>
                {selectedScheduleIds.length === schedules.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
              </button>
            </div>
            <div className={styles.scheduleList}>
              {schedules.map(schedule => (
                <label key={schedule.id} className={styles.scheduleCheckbox}>
                  <input
                    type="checkbox"
                    checked={selectedScheduleIds.includes(schedule.id)}
                    onChange={() => handleScheduleSelection(schedule.id)}
                  />
                  <span className={styles.scheduleInfo}>
                    <strong>{new Date(schedule.date).toLocaleString('pt-BR')}</strong>
                    <span className={styles.locationName}>
                      {schedule.location.name} - {schedule.location.city}
                    </span>
                    {schedule.location.seatingPlan && (
                      <span className={styles.zonesInfo}>
                        📍 Zonas: {schedule.location.seatingPlan.zones.join(', ')}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Ticket Types + Rules */}
          {selectedScheduleIds.length > 0 && (
            <div className={styles.priceConfiguration}>
              <h4>Configuração de Tipos de Ingresso</h4>
              {selectedScheduleIds.map(scheduleId => {
                const schedule = schedules.find(s => s.id === scheduleId);
                if (!schedule) return null;
                const configs = ticketTypes[scheduleId] || [];
                const availableZones = schedule.location.seatingPlan?.zones || ['general'];

                return (
                  <div key={scheduleId} className={styles.scheduleCard}>
                    <div className={styles.scheduleCardHeader}>
                      <strong>{new Date(schedule.date).toLocaleString('pt-BR')}</strong>
                      <span>{schedule.location.name} - {schedule.location.city}</span>
                    </div>

                    <div className={styles.ticketTypesList}>
                      {configs.map((config, ttIndex) => (
                        <div
                          key={config.id}
                          className={styles.ticketTypeCard}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('text/plain', String(ttIndex));
                            (e.currentTarget as HTMLElement).style.opacity = '0.4';
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)';
                          }}
                          onDragLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.borderColor = '';
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            (e.currentTarget as HTMLElement).style.borderColor = '';
                            (e.currentTarget as HTMLElement).style.opacity = '1';
                            const fromIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
                            if (fromIndex !== ttIndex) {
                              handleMoveTicketType(scheduleId, fromIndex, ttIndex);
                            }
                          }}
                          onDragEnd={(e) => {
                            (e.currentTarget as HTMLElement).style.opacity = '1';
                            (e.currentTarget as HTMLElement).style.borderColor = '';
                          }}
                        >
                          {/* Ticket type header */}
                          <div className={styles.ttHeader}>
                            <div className={styles.ttNameRow}>
                              <div className={styles.formGroup}>
                                <Label>Nome do Ingresso</Label>
                                <input
                                  type="text"
                                  placeholder="Ex: Inteira, Meia, VIP..."
                                  value={config.name}
                                  onChange={e => handleTTChange(scheduleId, ttIndex, 'name', e.target.value)}
                                  className={styles.textInput}
                                />
                              </div>
                              <div className={styles.formGroupSmall}>
                                <Label>Assentos</Label>
                                <input
                                  type="number"
                                  min={1}
                                  value={config.seatsPerTicket}
                                  onChange={e =>
                                    handleTTChange(scheduleId, ttIndex, 'seatsPerTicket', parseInt(e.target.value) || 1)
                                  }
                                  className={styles.textInput}
                                  title="Quantos assentos este ingresso ocupa"
                                />
                              </div>
                            </div>
                            <div className={styles.ttActions}>
                              <button
                                type="button"
                                className={styles.removeButton}
                                onClick={() => handleRemoveTicketType(scheduleId, ttIndex)}
                                title="Remover tipo de ingresso"
                                disabled={configs.length === 1}
                              >
                                <FaTimes />
                              </button>
                            </div>
                          </div>

                          {/* Rules */}
                          <div className={styles.rulesSection}>
                            {config.rules.map((rule, ruleIndex) => (
                              <div key={rule.id} className={styles.ruleCard}>
                                <div
                                  className={styles.ruleHeader}
                                  onClick={() => toggleRuleExpand(rule.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') toggleRuleExpand(rule.id); }}
                                >
                                  <span className={styles.chevron}>
                                    {expandedRules.has(rule.id) ? <FaChevronDown /> : <FaChevronRight />}
                                  </span>
                                  <span className={styles.ruleLabel}>Regra {ruleIndex + 1}</span>
                                  <span className={styles.ruleSummary}>
                                    {rule.selectedZones.join(', ') || '—'} · R$ {parseFloat(rule.price || '0').toFixed(2)}
                                    {rule.limitValue ? ` · ${rule.limitValue}` : ''}
                                  </span>
                                  <button
                                    type="button"
                                    className={styles.removeRuleButton}
                                    onClick={(e) => { e.stopPropagation(); handleRemoveRule(scheduleId, ttIndex, ruleIndex); }}
                                    disabled={config.rules.length === 1}
                                    title="Remover regra"
                                  >
                                    <FaTimes />
                                  </button>
                                </div>

                                {expandedRules.has(rule.id) && (
                                  <>
                                    {/* Zone checkboxes */}
                                    <div className={styles.zoneCheckboxList}>
                                      {availableZones.map(zone => (
                                        <label key={zone} className={styles.zoneCheckbox}>
                                          <input
                                            type="checkbox"
                                            checked={rule.selectedZones.includes(zone)}
                                            onChange={() => handleZoneToggle(scheduleId, ttIndex, ruleIndex, zone)}
                                          />
                                          <span>{zone}</span>
                                        </label>
                                      ))}
                                    </div>

                                    {/* Price + Limit */}
                                    <div className={styles.rulePriceRow}>
                                      <div className={styles.formGroup}>
                                        <Label>Preço (R$)</Label>
                                        <div className={styles.inputWithCurrency}>
                                          <span className={styles.currency}>R$</span>
                                          <input
                                            type="tel"
                                            value={rule.price}
                                            onChange={e =>
                                              handleRuleChange(scheduleId, ttIndex, ruleIndex, 'price', e.target.value)
                                            }
                                            className={styles.input}
                                          />
                                        </div>
                                      </div>
                                      <div className={styles.formGroup}>
                                        <Label>Limite</Label>
                                        <input
                                          type="text"
                                          placeholder="Ex: 200 ou 40%"
                                          value={rule.limitValue}
                                          onChange={e =>
                                            handleRuleChange(scheduleId, ttIndex, ruleIndex, 'limitValue', e.target.value)
                                          }
                                          className={styles.textInput}
                                          title="Limite de ingressos. Use número (200) ou porcentagem (40%)"
                                        />
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}

                            <button
                              type="button"
                              className={styles.addRuleButton}
                              onClick={() => handleAddRule(scheduleId, ttIndex)}
                            >
                              <FaPlus /> Adicionar Regra
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        className={styles.addTicketButton}
                        onClick={() => handleAddTicketType(scheduleId)}
                      >
                        <FaPlus /> Adicionar Tipo de Ingresso
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  container: css`
    background-color: white;
    border-radius: 8px;
    padding: 2rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid var(--neutral-200);
    gap: 1rem;
    flex-wrap: wrap;
    h3 {
      margin: 0;
      font-size: 1.5rem;
      color: var(--neutral-800);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      svg { color: var(--primary-500); }
    }
    @media (max-width: 640px) { h3 { font-size: 1.15rem; } }
  `,

  saveButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background-color: var(--primary-500);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s ease;
    &:hover:not(:disabled) { background-color: var(--primary-600); }
    &:disabled { background-color: var(--neutral-300); cursor: not-allowed; }
  `,

  emptyState: css`
    text-align: center;
    padding: 3rem;
    color: var(--neutral-500);
    font-style: italic;
    p { margin: 0; font-size: 1rem; }
  `,

  scheduleSelection: css` margin-bottom: 2rem; `,

  selectionHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  `,

  selectAllButton: css`
    padding: 0.5rem 1rem;
    background-color: transparent;
    border: 1px solid var(--primary-500);
    color: var(--primary-500);
    border-radius: 4px;
    font-size: 0.875rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    &:hover { background-color: var(--primary-500); color: white; }
  `,

  scheduleList: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
    background-color: var(--neutral-50);
    border-radius: 8px;
    max-height: 400px;
    overflow-y: auto;
  `,

  scheduleCheckbox: css`
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;
    background-color: white;
    border: 2px solid var(--neutral-200);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
    &:hover { border-color: var(--primary-400); background-color: var(--primary-50); }
    input[type="checkbox"] { margin-top: 0.25rem; width: 1.25rem; height: 1.25rem; cursor: pointer; }
  `,

  scheduleInfo: css`
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    strong { color: var(--neutral-800); font-size: 1rem; }
  `,

  locationName: css` color: var(--neutral-600); font-size: 0.875rem; `,

  zonesInfo: css`
    color: #10b981;
    font-size: 0.75rem;
    font-weight: 600;
    margin-top: 0.25rem;
  `,

  priceConfiguration: css`
    h4 { margin: 0 0 1rem 0; font-size: 1.25rem; color: var(--neutral-800); }
  `,

  scheduleCard: css`
    margin-bottom: 1.5rem;
    padding: 1.5rem;
    background-color: var(--neutral-50);
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
  `,

  scheduleCardHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--neutral-200);
    strong { font-size: 1.1rem; color: var(--neutral-800); }
    span { color: var(--neutral-600); font-size: 0.9rem; }
  `,

  ticketTypesList: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  ticketTypeCard: css`
    padding: 1.25rem;
    background-color: white;
    border: 1px solid var(--neutral-200);
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  ttHeader: css`
    display: flex;
    align-items: flex-start;
    gap: 1rem;
  `,

  ttNameRow: css`
    flex: 1;
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 1rem;
    @media (max-width: 640px) { grid-template-columns: 1fr; }
  `,

  removeButton: css`
    padding: 0.5rem;
    background: transparent;
    color: #f44336;
    border: 1px solid #f44336;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 2.2rem;
    min-height: 2.2rem;
    margin-top: 1.5rem;
    transition: all 0.2s ease;
    &:hover:not(:disabled) { background-color: #f44336; color: white; }
    &:disabled { opacity: 0.3; cursor: not-allowed; }
    svg { width: 0.9rem; height: 0.9rem; }
  `,

  ttActions: css`
    display: flex;
    align-items: flex-start;
    gap: 0.35rem;
    margin-top: 1.5rem;
  `,

  moveButton: css`
    padding: 0.5rem;
    background: transparent;
    color: var(--neutral-500);
    border: 1px solid var(--neutral-300);
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 2.2rem;
    min-height: 2.2rem;
    transition: all 0.2s ease;
    &:hover:not(:disabled) { background-color: var(--neutral-200); color: var(--neutral-800); }
    &:disabled { opacity: 0.3; cursor: not-allowed; }
    svg { width: 0.9rem; height: 0.9rem; }
  `,

  rulesSection: css`
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  ruleCard: css`
    padding: 1rem;
    background-color: var(--neutral-50);
    border: 1px solid var(--neutral-200);
    border-radius: 6px;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  `,

  ruleHeader: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    user-select: none;
    gap: 0.5rem;
  `,

  chevron: css`
    display: flex;
    align-items: center;
    color: var(--neutral-500);
    font-size: 0.8rem;
    flex-shrink: 0;
  `,

  ruleLabel: css`
    font-weight: 600;
    font-size: 0.85rem;
    color: var(--neutral-600);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    flex-shrink: 0;
  `,

  ruleSummary: css`
    flex: 1;
    font-size: 0.85rem;
    color: var(--neutral-500);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,

  removeRuleButton: css`
    padding: 0.3rem;
    background: transparent;
    color: #f44336;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    transition: opacity 0.2s;
    &:hover { opacity: 0.7; }
    &:disabled { opacity: 0.2; cursor: not-allowed; }
    svg { width: 0.8rem; height: 0.8rem; }
  `,

  zoneCheckboxList: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  `,

  zoneCheckbox: css`
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.35rem 0.65rem;
    background-color: white;
    border: 1px solid var(--neutral-300);
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.85rem;
    transition: all 0.15s ease;
    &:has(input:checked) {
      background-color: var(--primary-100);
      border-color: var(--primary-500);
      font-weight: 600;
    }
    input { accent-color: var(--primary-500); }
  `,

  rulePriceRow: css`
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 1rem;
    @media (max-width: 640px) { grid-template-columns: 1fr; }
  `,

  formGroup: css`
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  `,

  formGroupSmall: css`
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    max-width: 100px;
  `,

  inputWithCurrency: css`
    display: flex;
    align-items: center;
    background-color: white;
    border: 1px solid var(--neutral-300);
    border-radius: 4px;
    overflow: hidden;
    &:focus-within { border-color: var(--primary-500); box-shadow: 0 0 0 2px rgba(var(--primary-500-rgb), 0.1); }
  `,

  currency: css`
    padding: 0 0.75rem;
    background-color: var(--neutral-100);
    color: var(--neutral-700);
    font-weight: 600;
    line-height: 2.5rem;
    border-right: 1px solid var(--neutral-300);
  `,

  input: css`
    flex: 1;
    padding: 0.75rem;
    border: none;
    outline: none;
    font-size: 1rem;
    color: var(--neutral-800);
  `,

  textInput: css`
    padding: 0.6rem 0.75rem;
    border: 1px solid var(--neutral-300);
    border-radius: 4px;
    font-size: 0.95rem;
    color: var(--neutral-800);
    background-color: white;
    &:focus { outline: none; border-color: var(--primary-500); box-shadow: 0 0 0 2px rgba(var(--primary-500-rgb), 0.1); }
    &::placeholder { color: var(--neutral-400); }
  `,

  addRuleButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    padding: 0.5rem 0.75rem;
    background-color: transparent;
    color: var(--primary-500);
    border: 1px dashed var(--primary-400);
    border-radius: 4px;
    font-size: 0.85rem;
    cursor: pointer;
    transition: all 0.15s ease;
    &:hover { background-color: var(--primary-50); border-style: solid; }
    svg { width: 0.8rem; height: 0.8rem; }
  `,

  addTicketButton: css`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background-color: var(--primary-500);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 0.9rem;
    cursor: pointer;
    transition: background-color 0.2s ease;
    &:hover { background-color: var(--primary-600); }
    svg { width: 0.9rem; height: 0.9rem; }
  `,
};

export default EventPricingManager;
