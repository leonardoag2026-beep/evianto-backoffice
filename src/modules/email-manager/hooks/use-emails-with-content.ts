import { useCallback, useMemo } from 'react';
import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import emailService, {
  type GetEmailsParams,
  type EmailMessage,
  type PaginatedEmailsResponse,
} from '../../../api/services/email.service';

interface UseEmailsWithContentOptions {
  mailboxPath?: string;
  limit?: number;
  q?: string;
  unreadOnly?: boolean;
}

interface UseEmailsWithContentResult {
  emails: EmailMessage[];
  total: number;
  currentPage: number;
  totalPages: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  loadError: boolean;
  refetch: () => void;
  loadMore: () => void;
  /** Busca o conteúdo de um email específico já carregado na listagem */
  getEmailContent: (uid: string | number) => EmailMessage | undefined;
}

export const EMAILS_WITH_CONTENT_KEY = 'emailsWithContent';

export function useEmailsWithContent(
  options: UseEmailsWithContentOptions = {}
): UseEmailsWithContentResult {
  const { mailboxPath = 'INBOX', limit = 30, q, unreadOnly } = options;

  const params: Omit<GetEmailsParams, 'page'> = {
    mailboxPath,
    limit,
    q,
    unreadOnly,
  };

  const queryKey = [EMAILS_WITH_CONTENT_KEY, mailboxPath, limit, q, unreadOnly] as const;

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery<PaginatedEmailsResponse, Error, InfiniteData<PaginatedEmailsResponse, number>, typeof queryKey, number>({
    queryKey,
    queryFn: ({ pageParam }) =>
      emailService.getEmails({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.page >= lastPage.totalPages) return undefined;
      return lastPage.page + 1;
    },
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const emails = useMemo(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.messages);
  }, [data]);

  const total = useMemo(() => {
    return data?.pages[0]?.total ?? 0;
  }, [data]);

  const currentPage = useMemo(() => {
    if (!data) return 0;
    return isFetchingNextPage ? data.pages.length + 1 : data.pages.length;
  }, [data, isFetchingNextPage]);

  const totalPages = useMemo(() => {
    return data?.pages[data.pages.length - 1]?.totalPages ?? 0;
  }, [data]);

  const isLoadingMore = isFetchingNextPage;
  const hasMore = hasNextPage ?? false;
  const loadError = isError && !isLoadingMore;

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefetch = useCallback(() => {
    void refetch();
  }, [refetch]);

  const getEmailContent = useCallback(
    (uid: string | number): EmailMessage | undefined => {
      return emails.find((e) => String(e.uid) === String(uid));
    },
    [emails]
  );

  return {
    emails,
    total,
    currentPage,
    totalPages,
    isLoading: isLoading && !isFetchingNextPage,
    isLoadingMore,
    hasMore,
    loadError,
    refetch: handleRefetch,
    loadMore,
    getEmailContent,
  };
}
