export interface FoundProps {
  url: string;
  time: number;
}

function toEmbed(url: string, time: number) {
  const id = new URL(url).searchParams.get("v");
  return `https://www.youtube.com/embed/${id}?start=${time}`;
}

export const Found = ({ url, time }: FoundProps) => {
  return (
    <>
      <iframe width="560" height="315" src={toEmbed(url, time)}></iframe>
    </>
  );
};
