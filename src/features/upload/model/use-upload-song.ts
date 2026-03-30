import { useMutation } from "@tanstack/react-query";
import { uploadSong, type UploadSongPayload } from "../api/upload-song";

export const useUploadSong = () => {
  return useMutation({
    mutationFn: (payload: UploadSongPayload) => uploadSong(payload),
  });
};
