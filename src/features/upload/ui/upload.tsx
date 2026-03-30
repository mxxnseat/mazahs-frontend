import { useState } from "react";
import { useUploadSong } from "../model/use-upload-song";

export const Upload = () => {
  const [uploadUrl, setUploadUrl] = useState("");
  const uploadSongMutation = useUploadSong();

  return (
    <div className="upload">
      <input
        value={uploadUrl}
        placeholder="http://youtube.com"
        onChange={(e) => setUploadUrl(e.target.value)}
      />
      <button onClick={() => uploadSongMutation.mutate({ url: uploadUrl })}>
        Upload
      </button>
    </div>
  );
};
