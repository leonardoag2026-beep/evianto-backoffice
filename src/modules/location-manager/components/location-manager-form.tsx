import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';
import { FaEdit, FaSave, FaTimes } from 'react-icons/fa';

/* Hooks */
import {
  useLocation,
  useCreateLocation,
  useUpdateLocation,
} from "../hooks/location-manager.hooks";

/* UI Components */
import Input from '../../../shared/ui/input';
import Label from '../../../shared/ui/label';

/* Utils */
import { getImageUrlFromObject } from '../../../shared/utils';

const styles = {
  container: css`
    /* No default margin/padding; outer pages control layout */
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

  imageUpload: css`
    display: flex;
    flex-direction: column;
    gap: 1rem;
  `,

  imagePreview: css`
    width: 100%;
    max-width: 400px;
    height: 250px;
    border-radius: 8px;
    object-fit: cover;
    border: 2px solid var(--neutral-200);

    @media (max-width: 480px) {
      height: auto;
      aspect-ratio: 16/9;
    }
  `,

  fileInput: css`
    padding: 0.75rem;
    border: 1px solid var(--neutral-200);
    border-radius: 4px;
    background-color: white;
    font-size: 1rem;
    cursor: pointer;
    transition: border-color 0.2s ease;

    &:hover {
      border-color: var(--primary-400);
    }

    &:focus {
      outline: none;
      border-color: var(--primary-400);
      box-shadow: 0 0 0 3px var(--primary-100);
    }
  `,

  imageInfo: css`
    font-size: 0.875rem;
    color: var(--neutral-500);
    font-style: italic;
  `,
};

interface LocationFormData {
  name: string;
  street: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  shortDescription?: string;
  mediumDescription?: string;
  longDescription?: string;
  detailedDescription?: string;
}

type FormMode = "view" | "edit" | "create";

interface LocationManagerFormProps {
  id?: string;
  defaultMode?: FormMode;
  className?: string;
  style?: React.CSSProperties;
}

const LocationManagerForm: React.FC<LocationManagerFormProps> = ({
  id,
  defaultMode,
  className,
  style,
}) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<FormMode>(
    defaultMode || (id ? "view" : "create")
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const {
    data: locationData,
    isLoading: isLoadingLocation,
    error: locationError,
  } = useLocation(id || "", !!id);

  const createLocation = useCreateLocation();
  const updateLocation = useUpdateLocation();

  const methods = useForm<LocationFormData>({
    defaultValues: {
      name: '',
      street: '',
      neighborhood: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
      shortDescription: '',
      mediumDescription: '',
      longDescription: '',
      detailedDescription: '',
    },
  });

  const { handleSubmit, reset, formState: { isDirty } } = methods;

  useEffect(() => {
    if (locationData && id) {
      reset({
        name: locationData.name || '',
        street: locationData.street || '',
        neighborhood: locationData.neighborhood || '',
        city: locationData.city || '',
        state: locationData.state || '',
        postalCode: locationData.postalCode || '',
        country: locationData.country || '',
        shortDescription: locationData.shortDescription || '',
        mediumDescription: locationData.mediumDescription || '',
        longDescription: locationData.longDescription || '',
        detailedDescription: locationData.detailedDescription || '',
      });
    }
  }, [locationData, id, reset]);

  const isEditMode = mode === "edit" || mode === "create";

  const handleModeToggle = () => {
    if (mode === "view") {
      setMode("edit");
    } else if (mode === "edit") {
      // Reset form to original data when canceling edit
      if (locationData && id) {
        reset({
          name: locationData.name,
          street: locationData.street,
          neighborhood: locationData.neighborhood,
          city: locationData.city,
          state: locationData.state,
          postalCode: locationData.postalCode,
          country: locationData.country,
          shortDescription: locationData.shortDescription,
          mediumDescription: locationData.mediumDescription,
          longDescription: locationData.longDescription,
          detailedDescription: locationData.detailedDescription,
        });
      }
      setMode("view");
      // Reset image states
      setImageFile(null);
      setImagePreview(null);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: LocationFormData) => {
    try {
      const submitData = {
        ...data,
        image: imageFile || undefined,
      };

      if (mode === "create") {
        await createLocation.mutateAsync(submitData as any);
        navigate("/locations");
      } else if (mode === "edit" && id) {
        await updateLocation.mutateAsync({ id, data: submitData as any });
        setMode("view");
        setImageFile(null);
        setImagePreview(null);
      }
    } catch (err) {
      console.error("Error submitting form:", err);
    }
  };

  if (isLoadingLocation) {
    return (
      <div className={cx(styles.container, className)} style={style}>
        <div className={styles.loading}>Carregando local...</div>
      </div>
    );
  }

  if (locationError && id) {
    return (
      <div className={cx(styles.container, className)} style={style}>
        <div className={styles.error}>
          Erro ao carregar local. Tente novamente.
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
            ? "Criar Novo Local"
            : locationData?.name || "Local"}
        </h1>
        {id && (
          <button
            type="button"
            className={styles.modeButton}
            onClick={handleModeToggle}
            disabled={createLocation.isPending || updateLocation.isPending}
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
                {/* Full width - Name */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Input
                    name="name"
                    label="Nome do Local"
                    type="text"
                    placeholder="Digite o nome do local"
                    required
                  />
                </div>

                {/* Half width on tablet+ - Street */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="street"
                    label="Rua"
                    type="text"
                    placeholder="Digite a rua"
                  />
                </div>

                {/* Half width on tablet+ - Neighborhood */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="neighborhood"
                    label="Bairro"
                    type="text"
                    placeholder="Digite o bairro"
                  />
                </div>

                {/* Half width on tablet+ - City */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="city"
                    label="Cidade"
                    type="text"
                    placeholder="Digite a cidade"
                  />
                </div>

                {/* Quarter width on desktop - State */}
                <div className={styles.formGroup}>
                  <Input
                    name="state"
                    label="Estado"
                    type="text"
                    placeholder="Digite o estado (ex: SP)"
                  />
                </div>

                {/* Quarter width on desktop - Postal Code */}
                <div className={styles.formGroup}>
                  <Input
                    name="postalCode"
                    label="CEP"
                    type="text"
                    placeholder="Digite o CEP"
                  />
                </div>

                {/* Half width on tablet+ - Country */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Input
                    name="country"
                    label="País"
                    type="text"
                    placeholder="Digite o país"
                    required
                  />
                </div>
              </div>

              {/* Full width - Image */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="image">Imagem do Local</Label>
                <div className={styles.imageUpload}>
                  {(imagePreview || locationData?.image) && (
                    <img
                      src={imagePreview || (locationData?.image ? getImageUrlFromObject(locationData.image) : '')}
                      alt="Preview"
                      className={styles.imagePreview}
                    />
                  )}
                  <input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className={styles.fileInput}
                  />
                  <span className={styles.imageInfo}>
                    Formatos aceitos: JPG, PNG, GIF. Tamanho máximo recomendado: 2MB
                  </span>
                </div>
              </div>

              {/* Full width - Description fields */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="shortDescription">Descrição Curta</Label>
                <textarea
                  id="shortDescription"
                  {...methods.register("shortDescription")}
                  placeholder="Breve descrição para visualizações/cartões"
                  className={styles.textarea}
                />
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="mediumDescription">Descrição Média</Label>
                <textarea
                  id="mediumDescription"
                  {...methods.register("mediumDescription")}
                  placeholder="Descrição de tamanho médio para listagens"
                  className={styles.textarea}
                />
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="longDescription">Descrição Longa</Label>
                <textarea
                  id="longDescription"
                  {...methods.register("longDescription")}
                  placeholder="Descrição detalhada completa para a página do local"
                  className={styles.textarea}
                />
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label htmlFor="detailedDescription">Descrição Detalhada</Label>
                <textarea
                  id="detailedDescription"
                  {...methods.register("detailedDescription")}
                  placeholder="Conteúdo estendido para informações abrangentes do local"
                  className={styles.textarea}
                />
              </div>
            </>
          ) : (
            <>
              <div className={cx(styles.formGrid)}>
                {/* Full width - Name */}
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Nome do Local</Label>
                  <div className={styles.displayValue}>
                    {locationData?.name || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Half width on tablet+ - Street */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>Rua</Label>
                  <div className={styles.displayValue}>
                    {locationData?.street || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Half width on tablet+ - Neighborhood */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>Bairro</Label>
                  <div className={styles.displayValue}>
                    {locationData?.neighborhood || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Half width on tablet+ - City */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>Cidade</Label>
                  <div className={styles.displayValue}>
                    {locationData?.city || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Quarter width on desktop - State */}
                <div className={styles.formGroup}>
                  <Label>Estado</Label>
                  <div className={styles.displayValue}>
                    {locationData?.state || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Quarter width on desktop - Postal Code */}
                <div className={styles.formGroup}>
                  <Label>CEP</Label>
                  <div className={styles.displayValue}>
                    {locationData?.postalCode || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Half width on tablet+ - Country */}
                <div className={cx(styles.formGroup, 'span-2')}>
                  <Label>País</Label>
                  <div className={styles.displayValue}>
                    {locationData?.country || (
                      <span className={styles.emptyValue}>Não informado</span>
                    )}
                  </div>
                </div>

                {/* Seating Plan Capacity (if exists) */}
                {locationData?.seatingPlan && (
                  <div className={cx(styles.formGroup, 'span-2')}>
                    <Label>Capacidade</Label>
                    <div className={styles.displayValue}>
                      {locationData.seatingPlan.capacity} pessoas
                    </div>
                  </div>
                )}
              </div>

              {/* Full width - Image */}
              {locationData?.image && (
                <div className={cx(styles.formGroup, 'span-full')}>
                  <Label>Imagem do Local</Label>
                  <img
                    src={getImageUrlFromObject(locationData.image)}
                    alt={locationData.name}
                    className={styles.imagePreview}
                  />
                </div>
              )}

              {/* Full width - Description fields */}
              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Curta</Label>
                <div className={styles.displayValue}>
                  {locationData?.shortDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Média</Label>
                <div className={styles.displayValue}>
                  {locationData?.mediumDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Longa</Label>
                <div className={styles.displayValue}>
                  {locationData?.longDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>

              <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Descrição Detalhada</Label>
                <div className={styles.displayValue}>
                  {locationData?.detailedDescription || (
                    <span className={styles.emptyValue}>Não informado</span>
                  )}
                </div>
              </div>
            </>
          )}

          {isEditMode && (
            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => navigate("/locations")}
                disabled={createLocation.isPending || updateLocation.isPending}
              >
                <FaTimes /> Voltar
              </button>
              <button
                type="submit"
                className={styles.modeButton}
                disabled={
                  createLocation.isPending || updateLocation.isPending || (!isDirty && !imageFile)
                }
              >
                <FaSave />{" "}
                {mode === "create" ? "Criar Local" : "Salvar Alterações"}
              </button>
            </div>
          )}
        </form>
      </FormProvider>
    </motion.div>
  );
};

export default LocationManagerForm;
