import { useCallback, useEffect, useRef, useState } from 'react';
import { css, cx } from '@emotion/css';
import { $getSelection, $isRangeSelection, $createParagraphNode, FORMAT_TEXT_COMMAND, FORMAT_ELEMENT_COMMAND, UNDO_COMMAND, REDO_COMMAND } from 'lexical';
import { $wrapNodes, $isListNode, ListNode } from '@lexical/list';
import { $createHeadingNode, $createQuoteNode, HeadingTagType } from '@lexical/rich-text';
import { $setBlocksType } from '@lexical/selection';
import { $findMatchingParent } from '@lexical/utils';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  MdFormatBold,
  MdFormatItalic,
  MdFormatUnderlined,
  MdFormatListBulleted,
  MdFormatListNumbered,
  MdFormatQuote,
  MdTitle,
  MdUndo,
  MdRedo,
} from 'react-icons/md';

const styles = {
  toolbar: css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem 0.75rem;
    border-bottom: 1px solid var(--neutral-200);
    background-color: var(--neutral-50);
  `,

  divider: css`
    width: 1px;
    height: 1.5rem;
    background-color: var(--neutral-300);
    margin: 0 0.25rem;
  `,

  button: css`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2rem;
    height: 2rem;
    border: none;
    border-radius: 0.375rem;
    background: transparent;
    color: var(--neutral-600);
    cursor: pointer;
    font-size: 1.125rem;
    transition: all 0.15s ease;

    &:hover {
      background-color: var(--neutral-200);
      color: var(--neutral-900);
    }

    &:focus-visible {
      outline: 2px solid var(--primary-200);
      outline-offset: 1px;
    }
  `,

  buttonActive: css`
    background-color: var(--primary-100);
    color: var(--primary-700);
  `,

  select: css`
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--neutral-300);
    border-radius: 0.375rem;
    background: #ffffff;
    color: var(--neutral-700);
    font-size: 0.8125rem;
    cursor: pointer;
    outline: none;
    transition: border-color 0.15s ease;

    &:focus {
      border-color: var(--primary-500);
    }
  `,
};

type BlockType = 'paragraph' | 'h1' | 'h2' | 'h3' | 'ul' | 'ol' | 'quote';

export default function ToolbarPlugin() {
  const [editor] = useLexicalComposerContext();
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [blockType, setBlockType] = useState<BlockType>('paragraph');

  const $updateToolbar = useCallback(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      setIsBold(selection.hasFormat('bold'));
      setIsItalic(selection.hasFormat('italic'));
      setIsUnderline(selection.hasFormat('underline'));

      const anchorNode = selection.anchor.getNode();
      let element =
        anchorNode.getKey() === 'root'
          ? anchorNode
          : $findMatchingParent(anchorNode, (e) => {
              const parent = e.getParent();
              return parent !== null && $isListNode(parent);
            });

      if (element === null) {
        element = anchorNode.getTopLevelElementOrThrow();
      }

      if ($isListNode(element)) {
        const parentList = $findMatchingParent(element, (e) => $isListNode(e));
        const listNode = parentList || element;
        const listType = listNode.getListType();
        setBlockType(listType === 'bullet' ? 'ul' : 'ol');
      } else {
        const tagName = element.getType();
        if (tagName === 'heading') {
          const headingType = element.getTag?.() || 'h1';
          setBlockType(headingType as BlockType);
        } else if (tagName === 'quote') {
          setBlockType('quote');
        } else {
          setBlockType('paragraph');
        }
      }
    }
  }, []);

  useEffect(() => {
    return editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        $updateToolbar();
      });
    });
  }, [editor, $updateToolbar]);

  const formatHeading = (headingTag: HeadingTagType) => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createHeadingNode(headingTag));
      }
    });
  };

  const formatBulletList = () => {
    editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left');
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $wrapNodes(selection, 'bullet');
      }
    });
  };

  const formatNumberedList = () => {
    editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, 'left');
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $wrapNodes(selection, 'number');
      }
    });
  };

  const formatQuote = () => {
    editor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        $setBlocksType(selection, () => $createQuoteNode());
      }
    });
  };

  return (
    <div className={styles.toolbar}>
      {/* Undo / Redo */}
      <button
        type="button"
        className={styles.button}
        onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
        aria-label="Desfazer"
        title="Desfazer"
      >
        <MdUndo />
      </button>
      <button
        type="button"
        className={styles.button}
        onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
        aria-label="Refazer"
        title="Refazer"
      >
        <MdRedo />
      </button>

      <div className={styles.divider} />

      {/* Text style selector */}
      <select
        className={styles.select}
        value={blockType}
        onChange={(e) => {
          const value = e.target.value;
          if (value === 'paragraph') {
            editor.update(() => {
              const selection = $getSelection();
              if ($isRangeSelection(selection)) {
                $setBlocksType(selection, () => $createParagraphNode());
              }
            });
          } else if (['h1', 'h2', 'h3'].includes(value)) {
            formatHeading(value as HeadingTagType);
          } else if (value === 'ul') {
            formatBulletList();
          } else if (value === 'ol') {
            formatNumberedList();
          } else if (value === 'quote') {
            formatQuote();
          }
        }}
        aria-label="Estilo de texto"
      >
        <option value="paragraph">Normal</option>
        <option value="h1">Título 1</option>
        <option value="h2">Título 2</option>
        <option value="h3">Título 3</option>
        <option value="ul">Lista</option>
        <option value="ol">Lista numerada</option>
        <option value="quote">Citação</option>
      </select>

      <div className={styles.divider} />

      {/* Formatting buttons */}
      <button
        type="button"
        className={cx(styles.button, isBold && styles.buttonActive)}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
        aria-label="Negrito"
        title="Negrito"
      >
        <MdFormatBold />
      </button>
      <button
        type="button"
        className={cx(styles.button, isItalic && styles.buttonActive)}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
        aria-label="Itálico"
        title="Itálico"
      >
        <MdFormatItalic />
      </button>
      <button
        type="button"
        className={cx(styles.button, isUnderline && styles.buttonActive)}
        onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')}
        aria-label="Sublinhado"
        title="Sublinhado"
      >
        <MdFormatUnderlined />
      </button>
    </div>
  );
}
