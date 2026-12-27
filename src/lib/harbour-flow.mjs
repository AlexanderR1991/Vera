// Display only. The game pools renewables before curtailment. Split the
// unused part proportionally for the diagram. A negative battery flow
// means charging. No round is active after the final turn.
export function harbourFlow(state,preview,day){
  if(!preview)return {wind:0,sun:0,gas:0,store:0};
  const {next,clean,spill,gas}=preview;
  const fraction=clean?(clean-spill)/clean:0;
  return {
    wind:next.wind*day.wind*fraction,
    sun:next.sun*day.sun*fraction,
    gas,
    store:state.charge-next.charge
  };
}
