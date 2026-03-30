export interface IdleProps {
  onClick: () => void;
}

export const Idle = ({ onClick }: IdleProps) => {
  return <button onClick={onClick}>Search</button>;
};
