import VeraMath.ForwardExamples

/-! Run the synthetic forward-engine example or its executable counterchecks. -/
def main (args : List String) : IO UInt32 := do
  if args != [] && args != ["--check"] then
    IO.eprintln "Usage: lake exe vera_motor [--check]"
    return 2
  let cases := VeraMath.ForwardExamples.cases
  if args == ["--check"] then
    for (name, passed) in cases do
      IO.println s!"{if passed then "PASS" else "FAIL"}  {name}"
  else
    IO.println "VERA · Vorausgerichteter Motor · synthetische Demonstration"
    IO.println "Die Kriterien und Prognosen sind gewählte Modellannahmen."
    IO.println ""
    for line in VeraMath.ForwardExamples.demoLines do
      IO.println line
  let failed := cases.filter (fun c => !c.2)
  IO.println s!"\n{cases.length - failed.length}/{cases.length} Gegenproben bestanden."
  if !failed.isEmpty then
    IO.eprintln "Mindestens eine Gegenprobe ist fehlgeschlagen."
    return 1
  return 0
