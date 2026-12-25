import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getEditedContent, resetContent, saveContent, uploadContentImage } from "../../services/Admin/contentService";
import { SITE_CONTENT_KEY } from "../common/useContent";

const ADMIN_CONTENT_KEY = ["admin_content"];

export const useGetEditedContent = () => useQuery({ queryKey: ADMIN_CONTENT_KEY, queryFn: getEditedContent });

// The list is updated by hand so the form never flashes the old text; the storefront's copy is fetched again
const useContentChange = (mutationFn, nextList) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: (response, variables) => {
            queryClient.setQueryData(ADMIN_CONTENT_KEY, (old) => old && { ...old, data: nextList(old.data, response, variables) });
            queryClient.invalidateQueries({ queryKey: SITE_CONTENT_KEY, refetchType: "all" });
            queryClient.invalidateQueries({ queryKey: ["admin_audit"] });
        },
    });
};

export const useSaveContent = () =>
    useContentChange(saveContent, (list, { data }) => [...list.filter(({ key }) => key !== data.key), data]);

export const useResetContent = () => useContentChange(resetContent, (list, _response, key) => list.filter((entry) => entry.key !== key));

export const useUploadContentImage = () => useMutation({ mutationFn: uploadContentImage });
