import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';
import { FaEdit, FaSave, FaTimes, FaImage } from 'react-icons/fa';

/* Hooks */
import {
  useEvent,
  useCreateEvent,
  useUpdateEvent,
  useCreateSchedule,
  useUpdateSchedule,
  useDeleteSchedule,
} from "../hooks/events-manager.hooks";
import { usePerformers } from '../../performer-manager/hooks/performer-manager.hooks';

/* UI Components */
import Input from '../../../shared/ui/input';
import Label from '../../../shared/ui/label';

/* Utils */
import { getImageUrlFromObject } from '../../../shared/utils';

const styles = {
  container: css`
    /* No default width constraints; outer pages control layout */
  `,

  header: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-xl);
    gap: 1rem;
    flex-wrap: wrap;

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: stretch;
    }
  `,

  title: css`
    font-size: var(--fs-700);
    color: var(--neutral-800);
    margin: 0;

    @media (max-width: 640px) {
      font-size: var(--fs-500);
    }
  `,

  modeButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background-color: var(--primary-500);
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--primary-600);
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `,

  cancelButton: css`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 1.5rem;
    background-color: var(--neutral-200);
    color: var(--neutral-700);
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--neutral-300);
    }
  `,

  form: css`
    background: white;
    border-radius: 8px;
    padding: var(--spacing-lg);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    @media (max-width: 640px) {
      padding: var(--spacing-md);
    }
  `,

  formGrid: css`
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;

    @media (min-width: 768px) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (min-width: 1024px) {
      grid-template-columns: repeat(4, 1fr);
    }
  `,

  formGroup: css`
    margin-bottom: 1.5rem;

    &.span-full {
      grid-column: 1 / -1;
    }

    &.span-2 {
      @media (min-width: 768px) {
        grid-column: span 2;
      }
    }

    &.span-3 {
      @media (min-width: 1024px) {
        grid-column: span 3;
      }
    }
  `,

  label: css`
    display: block;
    margin-bottom: 0.5rem;
    color: var(--neutral-700);
    font-weight: 500;
    font-size: 0.875rem;
  `,

  input: css`
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    background-color: white;
    font-size: 1rem;
    transition: border-color 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &:disabled {
      background-color: var(--neutral-50);
      cursor: not-allowed;
      color: var(--neutral-600);
    }

    &.error {
      border-color: #f44336;
    }
  `,

  textarea: css`
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    background-color: white;
    font-size: 1rem;
    min-height: 100px;
    resize: vertical;
    font-family: inherit;
    transition: border-color 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &:disabled {
      background-color: var(--neutral-50);
      cursor: not-allowed;
      color: var(--neutral-600);
    }

    &.error {
      border-color: #f44336;
    }
  `,

  select: css`
    width: 100%;
    padding: 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    background-color: white;
    font-size: 1rem;
    cursor: pointer;
    transition: border-color 0.2s ease;

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    &:disabled {
      background-color: var(--neutral-50);
      cursor: not-allowed;
      color: var(--neutral-600);
    }

    &.error {
      border-color: #f44336;
    }
  `,

  errorMessage: css`
    color: #f44336;
    font-size: 0.75rem;
    margin-top: 0.25rem;
    display: block;
  `,

  fieldFooter: css`
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-top: 0.375rem;
  `,

  helperText: css`
    color: var(--neutral-500);
    font-size: 0.8125rem;
  `,

  charCounter: css`
    flex-shrink: 0;
    font-size: 0.75rem;
    color: var(--neutral-400);
    font-variant-numeric: tabular-nums;

    &.limit-reached {
      color: #f44336;
      font-weight: 600;
    }
  `,

  displayValue: css`
    padding: 0.75rem;
    background-color: var(--neutral-50);
    border-radius: 4px;
    color: var(--neutral-700);
    font-size: 1rem;
    min-height: 48px;
    display: flex;
    align-items: center;
  `,

  emptyValue: css`
    color: var(--neutral-400);
    font-style: italic;
  `,

  formActions: css`
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--neutral-200);
  `,

  loading: css`
    text-align: center;
    padding: var(--spacing-xl);
    color: var(--neutral-500);
    font-size: var(--fs-400);
  `,

  error: css`
    background-color: rgba(244, 67, 54, 0.1);
    color: #f44336;
    padding: 1rem;
    border-radius: 4px;
    margin-bottom: 1.5rem;
    border: 1px solid rgba(244, 67, 54, 0.3);
  `,

  imageUploadSection: css`
    margin-bottom: 1.5rem;
  `,

  imageUploadWrapper: css`
    display: flex;
    gap: 1rem;
    align-items: flex-start;

    @media (max-width: 640px) {
      flex-direction: column;
    }
  `,

  imageUploadButton: css`
    flex: 1;
    padding: 2rem;
    border: 2px dashed var(--neutral-300);
    border-radius: 8px;
    background-color: var(--neutral-50);
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    color: var(--neutral-600);

    &:hover {
      border-color: var(--primary-500);
      background-color: var(--primary-50);
      color: var(--primary-600);
    }

    input {
      display: none;
    }

    svg {
      font-size: 2rem;
    }
  `,

  imagePreview: css`
    width: 200px;
    height: 200px;
    border-radius: 8px;
    overflow: hidden;
    border: 2px solid var(--neutral-200);
    flex-shrink: 0;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    @media (max-width: 640px) {
      width: 100%;
      max-width: 200px;
      height: auto;
      aspect-ratio: 1;
    }
  `,

  imageLabel: css`
    font-weight: 600;
    margin-bottom: 0.5rem;
  `,

  // Multi-Select Tag Input Styles
  performerSelectContainer: css`
    position: relative;
    display: flex;
    flex-direction: column;
  `,

  performerInputWrapper: css`
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    background-color: white;
    min-height: 48px;
    align-items: center;
    transition: border-color 0.2s ease;

    &:focus-within {
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `,

  performerTag: css`
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.25rem 0.5rem;
    background-color: var(--primary-100);
    color: var(--primary-700);
    border-radius: 4px;
    font-size: 0.875rem;
    font-weight: 500;
  `,

  performerTagRemove: css`
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-600);
    
    &:hover {
      color: var(--primary-800);
    }
  `,

  performerSearchInput: css`
    flex: 1;
    min-width: 150px;
    border: none;
    outline: none;
    font-size: 1rem;
    background: transparent;
    color: var(--neutral-800);

    &::placeholder {
      color: var(--neutral-400);
    }
  `,

  performerDropdown: css`
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 0.25rem;
    max-height: 250px;
    overflow-y: auto;
    background: white;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    z-index: 50;
    list-style: none;
    padding: 0;
  `,

  performerDropdownItem: css`
    padding: 0.75rem 1rem;
    cursor: pointer;
    font-size: 0.95rem;
    color: var(--neutral-800);
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--neutral-50);
    }
  `,

  performerDropdownEmpty: css`
    padding: 0.75rem 1rem;
    color: var(--neutral-500);
    font-style: italic;
    font-size: 0.95rem;
  `,
};

interface EventFormData {
  slug: string;
  title: string;
  tagsCsv?: string;
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
  eventHighlight?: string;
  status: 'draft' | 'published' | 'archived';
  performerIds?: string[]; // <-- Matches backend payload perfectly
  schedules: Array<{ 
    id?: string;
    date: string; 
    locationId: string;
    status?: 'draft' | 'published' | 'archived';
    _deleted?: boolean;
  }>;
  posterImage?: FileList;
  bannerImage?: FileList;
}

type FormMode = "view" | "edit" | "create";

interface EventsManagerFormProps {
  id?: string;
  defaultMode?: FormMode;
  className?: string;
  style?: React.CSSProperties;
}

const EventsManagerForm: React.FC<EventsManagerFormProps> = ({
  id,
  defaultMode,
  className,
  style,
}) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<FormMode>(
    defaultMode || (id ? "view" : "create")
  );
  
  const [posterImagePreview, setPosterImagePreview] = useState<string | null>(null);
  const [bannerImagePreview, setBannerImagePreview] = useState<string | null>(null);
  
  // Custom Autocomplete Dropdown State
  const [performerSearch, setPerformerSearch] = useState('');
  const [isPerformerDropdownOpen, setIsPerformerDropdownOpen] = useState(false);

  const {
    data: eventData,
    isLoading: isLoadingEvent,
    error: eventError,
    refetch: refetchEvent,
  } = useEvent(id || "", !!id);

  // Fetch available performers
  const { data: performersData } = usePerformers({ limit: 100 });

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const createSchedule = useCreateSchedule();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();

  const methods = useForm<EventFormData>({
    defaultValues: {
      slug: '',
      title: '',
      tagsCsv: '',
      shortDescription: '',
      mediumDescription: '',
      longDescription: '',
      detailedDescription: '',
      eventHighlight: '',
      status: 'draft',
      performerIds: [],
      schedules: [],
    },
  });

  const { handleSubmit, reset, register, setValue, formState: { errors, isDirty }, watch } = methods;
  
  const posterImageFileList = watch('posterImage');
  const bannerImageFileList = watch('bannerImage');
  const selectedPerformerIds = watch('performerIds') || [];
  const eventHighlightValue = watch('eventHighlight') || '';

  // Filter performers for the dropdown
  const selectedPerformers = performersData?.performers.filter(p => selectedPerformerIds.includes(p.id)) || [];
  const availablePerformers = performersData?.performers.filter(p => 
    !selectedPerformerIds.includes(p.id) && 
    p.name.toLowerCase().includes(performerSearch.toLowerCase())
  ) || [];

  useEffect(() => {
    if (eventData && id) {
      reset({
        slug: eventData.slug || '',
        title: eventData.title || '',
        tagsCsv: (eventData as any)?.tags?.join(', ') || '',
        shortDescription: eventData.shortDescription || '',
        mediumDescription: eventData.mediumDescription || '',
        longDescription: eventData.longDescription || '',
        detailedDescription: eventData.detailedDescription || '',
        eventHighlight: eventData.eventHighlight || '',
        status: eventData.status || 'draft',
        performerIds: (eventData as any)?.performers?.map((p: any) => p.id) || [],
        schedules: eventData.schedules?.map(schedule => ({
          id: schedule.id,
          date: schedule.date,
          locationId: schedule.location.id,
          status: schedule.status
        })) || [],
      });
    }
  }, [eventData, id, reset]);

  const isEditMode = mode === "edit" || mode === "create";

  const handlePosterImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPosterImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setPosterImagePreview(null);
    }
  };

  const handleBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setBannerImagePreview(null);
    }
  };

  const handleModeToggle = () => {
    if (mode === "view") {
      setMode("edit");
    } else if (mode === "edit") {
      if (eventData && id) {
        reset({
          slug: eventData.slug,
          title: eventData.title,
          shortDescription: eventData.shortDescription,
          mediumDescription: eventData.mediumDescription,
          longDescription: eventData.longDescription,
          detailedDescription: eventData.detailedDescription,
          eventHighlight: eventData.eventHighlight || '',
          status: eventData.status,
          performerIds: (eventData as any)?.performers?.map((p: any) => p.id) || [],
          schedules: [],
        });
        setPosterImagePreview(null);
        setBannerImagePreview(null);
      }
      setMode("view");
    }
  };

  const handleAddPerformer = (performerId: string) => {
    setValue('performerIds', [...selectedPerformerIds, performerId], { shouldDirty: true });
    setPerformerSearch('');
  };

  const handleRemovePerformer = (performerId: string) => {
    setValue('performerIds', selectedPerformerIds.filter(id => id !== performerId), { shouldDirty: true });
  };

  const onSubmit = async (data: EventFormData) => {
    try {
      const tags = (data.tagsCsv || '')
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      const toIsoZ = (val?: string) => {
        if (!val) return val;
        if (/Z$/.test(val)) return val;
        const m = val.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
        if (m) {
          const [_, Y, M, D, h, mi, s] = m;
          const ss = s || '00';
          return `${Y}-${M}-${D}T${h}:${mi}:${ss}.000Z`;
        }
        const d = new Date(val);
        return isNaN(d.getTime()) ? val : d.toISOString();
      };

      if (mode === "create") {
        const createData: any = {
          slug: data.slug,
          title: data.title,
          ...(tags.length ? { tags } : {}),
          shortDescription: data.shortDescription,
          mediumDescription: data.mediumDescription,
          longDescription: data.longDescription,
          eventHighlight: data.eventHighlight?.trim() || undefined,
          status: data.status,
          performerIds: data.performerIds || [], 
          posterImage: data.posterImage?.[0] || undefined,
          bannerImage: data.bannerImage?.[0] || undefined,
        };
        
        const createdEvent = await createEvent.mutateAsync(createData);
        const eventId = createdEvent.id;

        const validSchedules = data.schedules.filter(s => s.date && s.locationId);
        
        for (const schedule of validSchedules) {
          await createSchedule.mutateAsync({
          eventId,
          locationId: schedule.locationId,
          date: toIsoZ(schedule.date) as string,
          status: schedule.status || 'draft',
          prices: [
            {
              zone: 'general',
              name: 'General Admission',
              price: 0,
            }
          ],
          });
        }

        navigate("/events");
      } else if (mode === "edit" && id) {
        const updateData: any = {
          slug: data.slug,
          title: data.title,
          ...(tags.length ? { tags } : {}),
          shortDescription: data.shortDescription,
          mediumDescription: data.mediumDescription,
          longDescription: data.longDescription,
          detailedDescription: data.detailedDescription,
          eventHighlight: data.eventHighlight?.trim() ?? '',
          status: data.status,
          performerIds: data.performerIds || [],
          posterImage: data.posterImage?.[0] || undefined,
          bannerImage: data.bannerImage?.[0] || undefined,
        };
        
        await updateEvent.mutateAsync({ id, data: updateData });

        const originalSchedules = eventData?.schedules || [];
        const currentSchedules = data.schedules;

        const schedulesToDelete = originalSchedules.filter(
          original => !currentSchedules.find(current => current.id === original.id)
        );

        const schedulesToUpdate = currentSchedules.filter(
          schedule => schedule.id && schedule.date && schedule.locationId
        );

        const schedulesToCreate = currentSchedules.filter(
          schedule => !schedule.id && schedule.date && schedule.locationId
        );

        for (const schedule of schedulesToDelete) {
          await deleteSchedule.mutateAsync(schedule.id);
        }

        for (const schedule of schedulesToUpdate) {
          await updateSchedule.mutateAsync({
            id: schedule.id!,
            data: {
              locationId: schedule.locationId,
              date: toIsoZ(schedule.date),
              status: schedule.status,
            },
          });
        }

        for (const schedule of schedulesToCreate) {
          await createSchedule.mutateAsync({
            eventId: id,
            locationId: schedule.locationId,
            date: toIsoZ(schedule.date) as string,
            status: schedule.status || 'draft',
            prices: [
              {
                zone: 'general',
                name: 'General Admission',
                price: 0,
              }
            ],
          });
        }

        await refetchEvent();

        setPosterImagePreview(null);
        setBannerImagePreview(null);
        setMode("view");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
    }
  };

  if (isLoadingEvent) {
    return (
      <div className={cx(styles.container, className)} style={style}>
        <div className={styles.loading}>Carregando evento...</div>
      </div>
    );
  }

  if (eventError && id) {
    return (
      <div className={cx(styles.container, className)} style={style}>
        <div className={styles.error}>
          Erro ao carregar evento. Tente novamente.
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={cx(styles.container, className)}
      style={style}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className={styles.header}>
        <h1 className={styles.title}>
          {mode === "create"
            ? "Criar Novo Evento"
            : eventData?.title || "Evento"}
        </h1>
        {id && (
          <button
            type="button"
            className={styles.modeButton}
            onClick={handleModeToggle}
            disabled={createEvent.isPending || updateEvent.isPending}
          >
            {mode === "view" ? (
              <>
                <FaEdit /> Editar
              </>
            ) : (
              <>
                <FaTimes /> Cancelar
              </>
            )}
          </button>
        )}
      </div>

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          {isEditMode ? (
            <>
              <div className={cx(styles.formGrid)}>
                {/* Half width on tablet+ - Slug */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="slug"
                    label="Slug"
                    type="text"
                    placeholder="evento-exemplo"
                    required
                  />
                </div>

                {/* Half width on tablet+ - Title */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="title"
                    label="Título"
                    type="text"
                    placeholder="Digite o título do evento"
                    required
                  />
                </div>

                {/* Full width - Tags */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Input
                    name="tagsCsv"
                    label="Tags (separadas por vírgula)"
                    type="text"
                    placeholder="rock, festival, pop"
                  />
                </div>

                {/* Full width - Status */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label htmlFor="status" required>Status</Label>
                  <select
                    id="status"
                    {...methods.register("status")}
                    className={cx(styles.select, errors.status && "error")}
                  >
                    <option value="draft">Rascunho</option>
                    <option value="published">Publicado</option>
                    <option value="archived">Arquivado</option>
                  </select>
                  {errors.status && (
                    <span className={styles.errorMessage}>
                      {errors.status.message as string}
                    </span>
                  )}
                </div>

                {/* Full width - Performers Searchable Dropdown */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Artistas (Performers)</Label>
                  <div className={styles.performerSelectContainer}>
                    <div className={styles.performerInputWrapper}>
                      {selectedPerformers.map(p => (
                        <span key={p.id} className={styles.performerTag}>
                          {p.name}
                          <div 
                            className={styles.performerTagRemove} 
                            onMouseDown={(e) => {
                              e.preventDefault(); // Prevents input from losing focus
                              handleRemovePerformer(p.id);
                            }}
                          >
                            <FaTimes size={12} />
                          </div>
                        </span>
                      ))}
                      <input
                        type="text"
                        className={styles.performerSearchInput}
                        placeholder={selectedPerformers.length === 0 ? "Buscar e adicionar artistas..." : ""}
                        value={performerSearch}
                        onChange={e => setPerformerSearch(e.target.value)}
                        onFocus={() => setIsPerformerDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setIsPerformerDropdownOpen(false), 150)}
                      />
                    </div>
                    {isPerformerDropdownOpen && (
                      <ul className={styles.performerDropdown}>
                        {availablePerformers.length > 0 ? (
                          availablePerformers.map(p => (
                            <li 
                              key={p.id} 
                              className={styles.performerDropdownItem}
                              onMouseDown={(e) => {
                                e.preventDefault(); // Keeps input focused
                                handleAddPerformer(p.id);
                              }}
                            >
                              {p.name}
                            </li>
                          ))
                        ) : (
                          <li className={styles.performerDropdownEmpty}>
                            Nenhum artista disponível encontrado.
                          </li>
                        )}
                      </ul>
                    )}
                  </div>
                </div>

              </div>

              {/* Full width - Event Highlight */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="eventHighlight">Chamada de Marketing</Label>
                <input
                  id="eventHighlight"
                  type="text"
                  {...methods.register("eventHighlight", { maxLength: 60 })}
                  placeholder="Exemplo: Vendendo rápido! 🔥"
                  className={cx(styles.input, errors.eventHighlight && "error")}
                  maxLength={60}
                />
                <div className={styles.fieldFooter}>
                  <span className={styles.helperText}>
                    Esse destaque será exibido na página pública do evento.
                  </span>
                  <span
                    className={cx(
                      styles.charCounter,
                      eventHighlightValue.length >= 60 && 'limit-reached'
                    )}
                  >
                    {eventHighlightValue.length}/60
                  </span>
                </div>
              </div>

              {/* Full width - Short Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="shortDescription">Descrição Curta</Label>
                <textarea
                  id="shortDescription"
                  {...methods.register("shortDescription")}
                  placeholder="Breve descrição para cards/previews"
                  className={styles.textarea}
                  rows={2}
                />
              </div>

              {/* Full width - Medium Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="mediumDescription">Descrição Média</Label>
                <textarea
                  id="mediumDescription"
                  {...methods.register("mediumDescription")}
                  placeholder="Descrição média para listagens"
                  className={styles.textarea}
                  rows={3}
                />
              </div>

              {/* Full width - Long Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="longDescription">Descrição Longa</Label>
                <textarea
                  id="longDescription"
                  {...methods.register("longDescription")}
                  placeholder="Descrição completa para página do evento"
                  className={styles.textarea}
                  rows={5}
                />
              </div>

              {/* Full width - Detailed Description (only in edit mode) */}
              {mode === "edit" && (
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label htmlFor="detailedDescription">Descrição Detalhada</Label>
                  <textarea
                    id="detailedDescription"
                    {...methods.register("detailedDescription")}
                    placeholder="Conteúdo detalhado estendido"
                    className={styles.textarea}
                    rows={5}
                  />
                </div>
              )}

              {/* Full width - Poster Image Upload */}
              <div className={cx(styles.imageUploadSection, 'span-full')}>
                <Label className={styles.imageLabel}>Imagem Poster</Label>
                <div className={styles.imageUploadWrapper}>
                  <label className={styles.imageUploadButton}>
                    <FaImage />
                    <span>
                      {posterImageFileList?.[0]?.name || "Selecionar Imagem Poster"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      {...register('posterImage', {
                        onChange: handlePosterImageChange
                      })}
                    />
                  </label>
                  {(posterImagePreview || (mode === "edit" && eventData?.posterImage)) && (
                    <div className={styles.imagePreview}>
                      <img
                        src={posterImagePreview || (eventData?.posterImage ? getImageUrlFromObject(eventData.posterImage) : '')}
                        alt="Poster preview"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Full width - Banner Image Upload */}
              <div className={cx(styles.imageUploadSection, 'span-full')}>
                <Label className={styles.imageLabel}>Imagem Banner</Label>
                <div className={styles.imageUploadWrapper}>
                  <label className={styles.imageUploadButton}>
                    <FaImage />
                    <span>
                      {bannerImageFileList?.[0]?.name || "Selecionar Imagem Banner"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      {...register('bannerImage', {
                        onChange: handleBannerImageChange
                      })}
                    />
                  </label>
                  {(bannerImagePreview || (mode === "edit" && eventData?.bannerImage)) && (
                    <div className={styles.imagePreview}>
                      <img
                        src={bannerImagePreview || (eventData?.bannerImage ? getImageUrlFromObject(eventData.bannerImage) : '')}
                        alt="Banner preview"
                      />
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={cx(styles.formGrid)}>
                {/* Half width on tablet+ - Slug */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>Slug</Label>
                  <div className={styles.displayValue}>
                    {eventData?.slug || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Half width on tablet+ - Title */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>Título</Label>
                  <div className={styles.displayValue}>
                    {eventData?.title || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Full width - Status */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Status</Label>
                  <div className={styles.displayValue}>
                    {eventData?.status === "published" && "Publicado"}
                    {eventData?.status === "draft" && "Rascunho"}
                    {eventData?.status === "archived" && "Arquivado"}
                    {!eventData?.status && (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Full Width - View Performers */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Artistas (Performers)</Label>
                  <div className={styles.displayValue}>
                    {(eventData as any)?.performers?.length
                      ? (eventData as any).performers.map((p: any) => p.name).join(', ')
                      : <span className={styles.emptyValue}>Nenhum artista vinculado</span>
                    }
                  </div>
                </div>
              </div>

              {/* Full width - Event Highlight */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Chamada de Marketing</Label>
                <div className={styles.displayValue}>
                  {eventData?.eventHighlight || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              {/* Full width - Short Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Curta</Label>
                <div className={styles.displayValue}>
                  {eventData?.shortDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              {/* Full width - Medium Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Média</Label>
                <div className={styles.displayValue}>
                  {eventData?.mediumDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              {/* Full width - Long Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Longa</Label>
                <div className={styles.displayValue}>
                  {eventData?.longDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              {/* Full width - Detailed Description */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Detalhada</Label>
                <div className={styles.displayValue}>
                  {eventData?.detailedDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              {/* Full width - Tags */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Tags</Label>
                <div className={styles.displayValue}>
                  {(eventData as any)?.tags?.length
                    ? (eventData as any).tags.join(', ')
                    : <span className={styles.emptyValue}>Não informado</span>
                  }
                </div>
              </div>

              {/* Full width - Poster Image Display */}
              {eventData?.posterImage && (
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Imagem Poster</Label>
                  <div className={styles.imagePreview}>
                    <img
                      src={getImageUrlFromObject(eventData.posterImage)}
                      alt="Poster"
                    />
                  </div>
                </div>
              )}

              {/* Full width - Banner Image Display */}
              {eventData?.bannerImage && (
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Imagem Banner</Label>
                  <div className={styles.imagePreview}>
                    <img
                      src={getImageUrlFromObject(eventData.bannerImage)}
                      alt="Banner"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {isEditMode && (
            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => navigate("/events")}
                disabled={createEvent.isPending || updateEvent.isPending}
              >
                <FaTimes /> Voltar
              </button>
              <button
                type="submit"
                className={styles.modeButton}
                disabled={
                  createEvent.isPending || updateEvent.isPending || (!isDirty && !posterImagePreview && !bannerImagePreview)
                }
              >
                <FaSave />{" "}
                {mode === "create" ? "Criar Evento" : "Salvar Alterações"}
              </button>
            </div>
          )}
        </form>
      </FormProvider>
    </motion.div>
  );
};

export default EventsManagerForm;