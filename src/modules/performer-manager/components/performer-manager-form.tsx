import { useEffect, useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { css, cx } from '@emotion/css';
import { FaEdit, FaSave, FaTimes, FaImage } from 'react-icons/fa';
import Input from '../../../shared/ui/input';
import Label from '../../../shared/ui/label';
import { getImageUrlFromObject } from '../../../shared/utils';
import { usePerformer, useCreatePerformer, useUpdatePerformer } from '../hooks/performer-manager.hooks';
import type { PerformerType } from '../../../api/services/events.service';

const styles = {
  // Utilizing standard layout styles similar to event/location forms
  container: css`width: 100%;`,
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
  form: css`
    background: white;
    border-radius: 8px;
    padding: var(--spacing-lg);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    @media (max-width: 480px) {
      padding: var(--spacing-md);
    }
  `,
  formGrid: css`display: grid; grid-template-columns: 1fr; gap: 1.5rem; @media (min-width: 768px) { grid-template-columns: repeat(2, 1fr); }`,
  formGroup: css`margin-bottom: 1.5rem; &.span-full { grid-column: 1 / -1; }`,
  textarea: css`width: 100%; padding: 0.75rem; border: 1px solid var(--neutral-200); border-radius: 4px; min-height: 100px; resize: vertical;`,
  select: css`width: 100%; padding: 0.75rem; border: 1px solid var(--neutral-200); border-radius: 4px; background: white;`,
  buttonPrimary: css`display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem; background: var(--primary-500); color: white; border: none; border-radius: 4px; cursor: pointer; &:hover { background: var(--primary-600); } &:disabled { opacity: 0.6; cursor: not-allowed; }`,
  buttonSecondary: css`display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem; background: var(--neutral-200); color: var(--neutral-700); border: none; border-radius: 4px; cursor: pointer; &:hover { background: var(--neutral-300); }`,
  actions: css`
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--neutral-200);

    @media (max-width: 480px) {
      flex-direction: column;
      button { width: 100%; justify-content: center; }
    }
  `,
  imagePreview: css`
    width: 200px;
    height: 200px;
    border-radius: 8px;
    object-fit: cover;
    border: 2px solid var(--neutral-200);
    margin-top: 1rem;

    @media (max-width: 480px) {
      width: 100%;
      max-width: 200px;
      height: auto;
      aspect-ratio: 1;
    }
  `,
  fileInputLabel: css`display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1rem; border: 1px dashed var(--primary-400); border-radius: 4px; cursor: pointer; color: var(--primary-600); &:hover { background: var(--primary-50); } input { display: none; }`
};

interface PerformerFormData {
  name: string;
  type: PerformerType;
  description?: string;
  profileImage?: FileList;
  gallery?: FileList;
}

interface PerformerManagerFormProps {
  id?: string;
  defaultMode?: "view" | "edit" | "create";
}

const PerformerManagerForm = ({ id, defaultMode }: PerformerManagerFormProps) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"view" | "edit" | "create">(defaultMode || (id ? "view" : "create"));
  const [profilePreview, setProfilePreview] = useState<string | null>(null);

  const { data: performerData, isLoading } = usePerformer(id || "", !!id);
  const createPerformer = useCreatePerformer();
  const updatePerformer = useUpdatePerformer();

  const methods = useForm<PerformerFormData>({
    defaultValues: { name: '', type: 'person', description: '' }
  });

  useEffect(() => {
    if (performerData && id) {
      methods.reset({
        name: performerData.name || '',
        type: performerData.type || 'person',
        description: performerData.description || '',
      });
    }
  }, [performerData, id, methods]);

  const handleProfileImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProfilePreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setProfilePreview(null);
    }
  };

  const onSubmit = async (data: PerformerFormData) => {
    try {
      const payload: any = {
        name: data.name,
        type: data.type,
        description: data.description,
        profileImage: data.profileImage?.[0] || undefined,
      };

      if (data.gallery && data.gallery.length > 0) {
         payload.gallery = Array.from(data.gallery);
      }

      if (mode === "create") {
        await createPerformer.mutateAsync(payload);
        navigate("/performers");
      } else if (mode === "edit" && id) {
        await updatePerformer.mutateAsync({ id, data: payload });
        setMode("view");
      }
    } catch (err) {
      console.error("Error submitting form:", err);
    }
  };

  const isEditMode = mode === "edit" || mode === "create";

  if (isLoading) return <div>Carregando artista...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>{mode === "create" ? "Adicionar Artista" : performerData?.name}</h1>
        {id && (
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={() => setMode(mode === "view" ? "edit" : "view")}
          >
            {mode === "view" ? <><FaEdit /> Editar</> : <><FaTimes /> Cancelar</>}
          </button>
        )}
      </div>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className={styles.form}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <Input name="name" label="Nome" required disabled={!isEditMode} />
            </div>
            
            <div className={styles.formGroup}>
              <Label required>Tipo</Label>
              <select {...methods.register("type")} className={styles.select} disabled={!isEditMode}>
                <option value="person">Pessoa</option>
                <option value="group">Grupo</option>
                <option value="company">Companhia</option>
              </select>
            </div>

            <div className={cx(styles.formGroup, 'span-full')}>
              <Label>Biografia / Descrição</Label>
              <textarea 
                {...methods.register("description")} 
                className={styles.textarea} 
                disabled={!isEditMode} 
                placeholder="Detalhes sobre o artista..."
              />
            </div>

            {/* Profile Image Upload */}
            <div className={cx(styles.formGroup, 'span-full')}>
              <Label>Imagem de Perfil</Label>
              {isEditMode && (
                <div>
                    <label className={styles.fileInputLabel}>
                    <FaImage /> Selecionar Imagem
                    <input 
                        type="file" 
                        accept="image/*" 
                        {...methods.register('profileImage', { onChange: handleProfileImageChange })} 
                    />
                    </label>
                </div>
              )}
              {(profilePreview || performerData?.profileImage) && (
                <img 
                  src={profilePreview || getImageUrlFromObject(performerData?.profileImage)} 
                  alt="Profile Preview" 
                  className={styles.imagePreview} 
                />
              )}
            </div>

            {/* Gallery Image Upload (Basic hookup) */}
            {isEditMode && (
                <div className={cx(styles.formGroup, 'span-full')}>
                <Label>Galeria de Imagens (Opcional)</Label>
                <div>
                    <label className={styles.fileInputLabel}>
                        <FaImage /> Selecionar Múltiplas Imagens
                        <input 
                            type="file" 
                            accept="image/*" 
                            multiple
                            {...methods.register('gallery')} 
                        />
                    </label>
                </div>
                </div>
            )}
          </div>

          {isEditMode && (
            <div className={styles.actions}>
              <button type="button" className={styles.buttonSecondary} onClick={() => navigate("/performers")}>
                Cancelar
              </button>
              <button 
                type="submit" 
                className={styles.buttonPrimary} 
                disabled={createPerformer.isPending || updatePerformer.isPending}
              >
                <FaSave /> {mode === "create" ? "Criar Artista" : "Salvar"}
              </button>
            </div>
          )}
        </form>
      </FormProvider>
    </motion.div>
  );
};

export default PerformerManagerForm;