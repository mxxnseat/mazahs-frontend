import { useState } from "react";
import { STATES, type States } from "../constants";
import { Found, type FoundProps } from "./found";
import { Idle } from "./idle";
import { Searching } from "./searching";

export const SearchSection = () => {
  const [state, setState] = useState<States>(STATES.IDLE);
  const [found, setFound] = useState<FoundProps | null>(null);

  if (state === STATES.IDLE) {
    return <Idle onClick={() => setState(STATES.SEARCHING)} />;
  }
  if (state === STATES.SEARCHING) {
    return (
      <Searching
        onResult={(status) => {
          if (status.url) {
            setFound({
              time: status.time,
              url: status.url,
            });
            return setState(STATES.FOUND);
          }
          setState(STATES.NOT_FOUND);
        }}
      />
    );
  }
  if (state === STATES.FOUND) {
    return <Found url={found!.url} time={found!.time} />;
  }
  if (state === STATES.NOT_FOUND) {
    return <>not found:( </>;
  }
};
