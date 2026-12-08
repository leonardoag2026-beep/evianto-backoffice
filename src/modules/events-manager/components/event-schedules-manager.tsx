import React, { useState, useEffect } from 'react';
import { css, cx } from '@emotion/css';
import { FaSave, FaTimes, FaPlus } from 'react-icons/fa';
import Label from '../../../shared/ui/label';
import { useLocations } from '../../location-manager/hooks/location-manager.hooks';
import { 
  useCreateSchedule, 
  useUpdateSchedule, 
  useDeleteSchedule,
  useEvent
} from '../hooks/events-manager.hooks';

interface LocalSchedule {
  id?: string;
  date: string;
  locationId: string;
  status?: 'draft' | 'published' | 'archived';
}

interface EventSchedulesManagerProps {
  eventId: string;
  className?: string;
  style?: React.CSSProperties;
}

export const EventSchedulesManager: React.FC<EventSchedulesManagerProps> = ({
  eventId,
  className,
  style,
}) => {
  const { data: locationsData } = useLocations({ limit: 100 });
  const { data: eventData, refetch: refetchEvent } = useEvent(eventId, !!eventId);
  const [schedules, setSchedules] = useState<LocalSchedule[]>([]);
  const [initialized, setInitialized] = useState(false);
  
  const createSchedule = useCreateSchedule();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();

  // Initialize schedules from API
  useEffect(() => {
    if (eventData?.schedules && !initialized) {
      setSchedules(eventData.schedules.map(s => ({
        id: s.id,
        date: s.date,
        locationId: s.location.id,
        status: s.status,
      })));
      setInitialized(true);
    }
  }, [eventData, initialized]);

  // Format a backend date string into a value accepted by input[type="date"] and input[type="time"]
  const splitDateTime = (dateStr?: string) => {
    if (!dateStr) return { date: '', time: '' };

    // If it's a datetime-local string (YYYY-MM-DDTHH:mm[:ss])
    const m = dateStr.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
    if (m) return { date: m[1], time: m[2] };

    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: '', time: '' };

    const pad = (n: number) => n.toString().padStart(2, '0');
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    return { date, time };
  };

  // Generate time options for the select
  const timeOptions = Array.from({ length: 48 }, (_, i) => {
    const hours = Math.floor(i / 2);
    const minutes = i % 2 === 0 ? '00' : '30';
    const time = `${hours.toString().padStart(2, '0')}:${minutes}`;
    return time;
  });

  const handleAddSchedule = () => {
    // Initialize with current date at 20:00 (default) or empty
    setSchedules([...schedules, { date: '', locationId: '', status: 'draft' }]);
  };

  const handleRemoveSchedule = async (index: number) => {
    const schedule = schedules[index];
    if (schedule.id) {
      // If schedule has an ID, delete from API
      try {
        await deleteSchedule.mutateAsync(schedule.id);
        refetchEvent();
      } catch (error) {
        console.error('Error deleting schedule:', error);
        alert('Erro ao deletar horário. Tente novamente.');
        return;
      }
    }
    // Remove from local state
    setSchedules(schedules.filter((_, i) => i !== index));
  };

  const handleScheduleChange = (index: number, field: 'date' | 'locationId' | 'status' | 'date-part' | 'time-part', value: string) => {
    setSchedules(prev => {
      const next = [...prev];
      if (!next[index]) return prev;

      if (field === 'date-part') {
        const { time } = splitDateTime(next[index].date);
        const newTime = time || '20:00'; // default time if none
        next[index].date = `${value}T${newTime}`;
      } else if (field === 'time-part') {
        const { date } = splitDateTime(next[index].date);
        const newDate = date || new Date().toISOString().split('T')[0];
        next[index].date = `${newDate}T${value}`;
      } else if (field === 'status') {
        next[index].status = value as 'draft' | 'published' | 'archived';
      } else {
        next[index].locationId = value;
      }
      return next;
    });
  };

  const handleSaveSchedules = async () => {
    const toIsoZ = (val: string) => {
      // If it's already an ISO UTC string, keep as-is
      if (typeof val === 'string' && /Z$/.test(val)) return val;

      // If it's a datetime-local string (YYYY-MM-DDTHH:mm[:ss])
      const m = typeof val === 'string' && val.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
      if (m) {
        const [_, Y, M, D, h, mi, s] = m;
        const ss = s || '00';
        // Preserve wall-clock time by encoding it as UTC without shifting
        return `${Y}-${M}-${D}T${h}:${mi}:${ss}.000Z`;
      }

      // Fallback: try Date parse
      const d = new Date(val);
      if (!isNaN(d.getTime())) return d.toISOString();
      throw new Error('Invalid datetime');
    };
    try {
      for (const schedule of schedules) {
        if (!schedule.date || !schedule.locationId) {
          alert('Preencha todos os campos obrigatórios (data e local).');
          return;
        }

        if (schedule.id) {
          // Update existing schedule
          await updateSchedule.mutateAsync({
            id: schedule.id,
            data: {
              locationId: schedule.locationId,
              date: toIsoZ(schedule.date),
              status: schedule.status || 'draft',
            },
          });
        } else {
          // Create new schedule
          await createSchedule.mutateAsync({
            eventId,
            locationId: schedule.locationId,
            date: toIsoZ(schedule.date),
            status: schedule.status || 'draft',
            prices: [
              {
                zone: 'general',
                name: 'Geral',
                price: 0,
                seatsPerTicket: 1,
              }
            ],
          });
        }
      }

      refetchEvent();
      alert('Horários salvos com sucesso!');
    } catch (error) {
      console.error('Error saving schedules:', error);
      alert('Erro ao salvar horários. Tente novamente.');
    }
  };

  const isSaving = createSchedule.isPending || updateSchedule.isPending || deleteSchedule.isPending;
  const canSave = schedules.length > 0 && schedules.every(s => s.date && s.locationId);

  return (
    <div className={cx(styles.container, className)} style={style}>
      <div className={styles.header}>
        <h3>Horários do Evento</h3>
        <div className={styles.headerButtons}>
          <button
            type="button"
            className={styles.addButton}
            onClick={handleAddSchedule}
            disabled={isSaving}
          >
            <FaPlus /> Adicionar Horário
          </button>
          {schedules.length > 0 && (
            <button
              type="button"
              className={styles.saveButton}
              onClick={handleSaveSchedules}
              disabled={!canSave || isSaving}
            >
              <FaSave /> {isSaving ? 'Salvando...' : 'Salvar Horários'}
            </button>
          )}
        </div>
      </div>

      {schedules.length === 0 ? (
        <div className={styles.emptyState}>
          Nenhum horário adicionado. Clique em "Adicionar Horário" para começar.
        </div>
      ) : (
        <div className={styles.schedulesList}>
          {schedules.map((schedule, index) => (
            <div key={index} className={styles.scheduleItem}>
              <div className={styles.scheduleFields}>
                <div className={styles.dateTimeGrid}>
                  <div className={styles.formGroup}>
                    <Label htmlFor={`schedule-date-${index}`}>Data</Label>
                    <input
                      id={`schedule-date-${index}`}
                      type="date"
                      value={splitDateTime(schedule.date).date}
                      onChange={(e) => handleScheduleChange(index, 'date-part', e.target.value)}
                      onClick={(e) => (e.target as any).showPicker?.()}
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <Label htmlFor={`schedule-time-${index}`}>Horário</Label>
                    <select
                      id={`schedule-time-${index}`}
                      value={splitDateTime(schedule.date).time}
                      onChange={(e) => handleScheduleChange(index, 'time-part', e.target.value)}
                      className={styles.select}
                    >
                      <option value="">Selecione</option>
                      {timeOptions.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <Label htmlFor={`schedule-location-${index}`}>Local</Label>
                  <select
                    id={`schedule-location-${index}`}
                    value={schedule.locationId}
                    onChange={(e) => handleScheduleChange(index, 'locationId', e.target.value)}
                    className={styles.select}
                  >
                    <option value="">Selecione um local</option>
                    {locationsData?.locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name} - {location.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <Label htmlFor={`schedule-status-${index}`}>Status</Label>
                  <select
                    id={`schedule-status-${index}`}
                    value={schedule.status || 'draft'}
                    onChange={(e) => handleScheduleChange(index, 'status', e.target.value)}
                    className={styles.select}
                  >
                    <option value="draft">Rascunho</option>
                    <option value="published">Publicado</option>
                    <option value="archived">Arquivado</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                className={styles.removeButton}
                onClick={() => handleRemoveSchedule(index)}
                title="Remover horário"
              >
                <FaTimes />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: css({
    background: 'white',
    borderRadius: 8,
    padding: 'var(--spacing-lg)',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
  }),

  header: css({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    gap: '1rem',
    flexWrap: 'wrap',

    h3: {
      margin: 0,
      fontSize: '1.25rem',
      fontWeight: 600,
      color: 'var(--neutral-800)',

      '@media (max-width: 640px)': {
        fontSize: '1.1rem',
      },
    },
  }),

  headerButtons: css({
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  }),

  addButton: css({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: 'var(--primary-500)',
    color: 'white',
    border: 'none',
    borderRadius: 4,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',

    ':hover': {
      backgroundColor: 'var(--primary-600)',
    },

    ':disabled': {
      backgroundColor: 'var(--neutral-300)',
      cursor: 'not-allowed',
    },
  }),

  saveButton: css({
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: 4,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',

    ':hover:not(:disabled)': {
      backgroundColor: '#059669',
    },

    ':disabled': {
      backgroundColor: 'var(--neutral-300)',
      cursor: 'not-allowed',
    },
  }),

  emptyState: css({
    textAlign: 'center',
    padding: '2rem',
    color: 'var(--neutral-400)',
    fontStyle: 'italic',
    backgroundColor: 'var(--neutral-50)',
    borderRadius: 8,
  }),

  schedulesList: css({
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  }),

  scheduleItem: css({
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
    padding: '1rem',
    backgroundColor: 'var(--neutral-50)',
    borderRadius: 4,
    border: '1px solid var(--neutral-200)',

    '@media (max-width: 640px)': {
      flexDirection: 'column',
    },
  }),

  scheduleFields: css({
    flex: 1,
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '1rem',

    '@media (min-width: 768px)': {
      gridTemplateColumns: '1.5fr 1fr 1fr',
    },
  }),

  dateTimeGrid: css({
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.5rem',
  }),

  formGroup: css({
    marginBottom: 0,
  }),

  input: css({
    width: '100%',
    padding: '0.75rem',
    border: '1px solid var(--neutral-200)',
    borderRadius: 4,
    backgroundColor: 'white',
    fontSize: '1rem',
    transition: 'border-color 0.2s ease',
    colorScheme: 'light', // Ensures native pickers are visible

    '&::-webkit-calendar-picker-indicator': {
      cursor: 'pointer',
      opacity: 1,
      display: 'block',
    },

    ':focus': {
      outline: 'none',
      borderColor: 'var(--primary-400)',
      boxShadow: '0 0 0 3px var(--primary-100)',
    },
  }),

  select: css({
    width: '100%',
    padding: '0.75rem',
    border: '1px solid var(--neutral-200)',
    borderRadius: 4,
    backgroundColor: 'white',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'border-color 0.2s ease',

    ':focus': {
      outline: 'none',
      borderColor: 'var(--primary-400)',
      boxShadow: '0 0 0 3px var(--primary-100)',
    },
  }),

  removeButton: css({
    padding: '0.5rem',
    backgroundColor: 'transparent',
    color: '#f44336',
    border: '1px solid #f44336',
    borderRadius: 4,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '2.5rem',
    height: '2.5rem',

    ':hover': {
      backgroundColor: '#f44336',
      color: 'white',
    },

    svg: {
      width: '1rem',
      height: '1rem',
    },
  }),
};
