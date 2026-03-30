import { http } from "../../../shared/api/http";

export interface UploadSongPayload {
  url: string;
}

export const uploadSong = async (payload: UploadSongPayload) => {
  const { data } = await http.put("/songs", payload);

  return data;
};
