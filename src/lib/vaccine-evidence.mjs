// BNT162b2, primary analysis through 14 November 2020, FDA review, table 6.
// Time is reported in thousands of person-years. Keep the two denominators distinct.
export const arms = [
  {name:"BNT162b2", cases:8, participants:18198, personYears:2214},
  {name:"Placebo", cases:162, participants:18325, personYears:2222}
];

export const proportion = arm => arm.cases / arm.participants;
const rate = arm => arm.cases / arm.personYears;
const [vaccine, placebo] = arms;
export const differencePoints = 100 * (proportion(placebo) - proportion(vaccine));
export const efficacyPercent = 100 * (1 - rate(vaccine) / rate(placebo));
