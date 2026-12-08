import { useEffect, useState } from 'react';
import { css, cx } from '@emotion/css';
import { $getRoot, $getSelection, type EditorState } from 'lexical';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { ListPlugin } from '@lexical/react/LexicalListPlugin';
import { LinkPlugin } from '@lexical/react/LexicalLinkPlugin';
import ToolbarPlugin from './plugins/toolbar-plugin';
import { $generateHtmlFromNodes, $generateNodesFromDOM } from '@lexical/html';

const styles = {
  wrapper: css`
    position: relative;
    border: 1px solid var(--neutral-300);
    border-radius: 0.5rem;
    overflow: hidden;
    background: #ffffff;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:focus-within {
      border-color: var(--primary-500);
      box-shadow: 0 0 0 3px rgba(0, 111, 111, 0.1);
    }
  `,

  editor: css`
    min-height: 12rem;
    max-height: 30rem;
    overflow-y: auto;
    padding: 1rem;
    font-size: 0.9375rem;
    line-height: 1.6;
    color: var(--neutral-900);
    outline: none;

    & p {
      margin: 0 0 0.5rem;
    }

    & h1, & h2, & h3 {
      margin: 1rem 0 0.5rem;
      font-weight: 600;
    }

    & ul, & ol {
      margin: 0.5rem 0;
      padding-left: 1.5rem;
    }

    & li {
      margin-bottom: 0.25rem;
    }

    & a {
      color: var(--primary-600);
      text-decoration: underline;
    }

    & blockquote {
      border-left: 3px solid var(--primary-300);
      margin: 0.5rem 0;
      padding-left: 1rem;
      color: var(--neutral-600);
    }

    & pre {
      background: var(--neutral-100);
      border-radius: 0.375rem;
      padding: 0.75rem;
      font-family: monospace;
      font-size: 0.8125rem;
      overflow-x: auto;
    }

    &:focus {
      outline: none;
    }
  `,

  placeholder: css`
    position: absolute;
    top: 3.5rem;
    left: 1rem;
    font-size: 0.9375rem;
    color: var(--neutral-500);
    pointer-events: none;
    user-select: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `,
};

// Lexical theme tokens
const editorTheme = {
  ltr: 'ltr',
  rtl: 'rtl',
  paragraph: 'editor-paragraph',
  heading: {
    h1: 'editor-heading-h1',
    h2: 'editor-heading-h2',
    h3: 'editor-heading-h3',
  },
  text: {
    bold: 'editor-text-bold',
    italic: 'editor-text-italic',
    underline: 'editor-text-underline',
    strikethrough: 'editor-text-strikethrough',
  },
  list: {
    ul: 'editor-list-ul',
    ol: 'editor-list-ol',
    listitem: 'editor-listitem',
  },
  link: 'editor-link',
  quote: 'editor-quote',
  code: 'editor-code',
  codeHighlight: {
    atrule: 'editor-token-atrule',
    attr: 'editor-token-attr',
    boolean: 'editor-token-boolean',
    builtin: 'editor-token-builtin',
    cdata: 'editor-token-cdata',
    char: 'editor-token-char',
    class: 'editor-token-class',
    'class-name': 'editor-token-class-name',
    comment: 'editor-token-comment',
    constant: 'editor-token-constant',
    deleted: 'editor-token-deleted',
    doctype: 'editor-token-doctype',
    entity: 'editor-token-entity',
    function: 'editor-token-function',
    important: 'editor-token-important',
    inserted: 'editor-token-inserted',
    keyword: 'editor-token-keyword',
    namespace: 'editor-token-namespace',
    number: 'editor-token-number',
    operator: 'editor-token-operator',
    prog: 'editor-token-prog',
    regex: 'editor-token-regex',
    selector: 'editor-token-selector',
    string: 'editor-token-string',
    symbol: 'editor-token-symbol',
    tag: 'editor-token-tag',
    unit: 'editor-token-unit',
    url: 'editor-token-url',
    variable: 'editor-token-variable',
  },
};

// Initial config for Lexical
function getEditorConfig(placeholder: string) {
  return {
    namespace: 'HermesTextEditor',
    theme: editorTheme,
    onError(error: Error) {
      console.error('Lexical editor error:', error);
    },
    nodes: [],
  };
}

export interface TextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  minHeight?: string;
  maxHeight?: string;
}

export function TextEditor({
  value = '',
  onChange,
  placeholder = 'Digite seu texto...',
  className,
  readOnly = false,
  minHeight,
  maxHeight,
}: TextEditorProps) {
  const [editorKey, setEditorKey] = useState(0);

  // Reset editor when value changes externally
  useEffect(() => {
    setEditorKey((k) => k + 1);
  }, [value]);

  const handleChange = (editorState: EditorState, editor: any) => {
    if (!onChange) return;
    editorState.read(() => {
      const html = $generateHtmlFromNodes(editor);
      onChange(html);
    });
  };

  const editorStyle = css`
    min-height: ${minHeight || '12rem'};
    max-height: ${maxHeight || '30rem'};
  `;

  return (
    <div className={cx(styles.wrapper, className)}>
      <LexicalComposer
        key={editorKey}
        initialConfig={{
          ...getEditorConfig(placeholder),
          editable: !readOnly,
        }}
      >
        {!readOnly && <ToolbarPlugin />}
        <RichTextPlugin
          contentEditable={
            <ContentEditable className={cx(styles.editor, editorStyle)} />
          }
          placeholder={
            <div className={styles.placeholder}>{placeholder}</div>
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <ListPlugin />
        <LinkPlugin />
        <OnChangePlugin onChange={handleChange} />
      </LexicalComposer>
    </div>
  );
}

export default TextEditor;
