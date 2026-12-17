export const MAX_LOG = 400;
export function makeLog(state) {
  return (txt, type = 'life') => {
    state.log.push({ m: state.ageM, txt, type });
    if (state.log.length > MAX_LOG) state.log.splice(0, state.log.length - MAX_LOG);
  };
}
