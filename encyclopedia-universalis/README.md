# Encyclopedia Universalis

**Was müssten wir einander beibringen, wenn wir von vorn anfangen müssten?**

Stell dir vor, du hast das letzte Exemplar eines Buches. Auf einer Seite steht, wie lang ein Ersatzteil sein muss. Du kannst jedes Wort lesen. Aber niemand weiß mehr, wie lang ein Fuß in der Werkstatt war, die das Buch geschrieben hat.

Welche Kleinigkeit hätte dir geholfen? Ein Strich auf der Seite, der genau einen Fuß lang war. Und der Hinweis, ob die Seite in Originalgröße vor dir liegt. [Was lässt sich selbst aus einer verkleinerten Kopie ablesen?](anfang.md#maßstab)

Das ist die Idee dieses Buches. **Bewahre mit jeder Antwort einen Weg, sie wiederzufinden, und eine Möglichkeit, sie zu widerlegen.**

[Die erste Probe](#ein-faden-zwischen-zwei-werkstätten) · [Die fünf Hefte](#die-fünf-hefte) · [Was fehlt](redaktion.md) · [English](#english)

## Ein Faden zwischen zwei Werkstätten

Nimm Papier, zwei lange Fäden und einen Stift. Du kannst beide Werkstätten selbst spielen.

1. **Erfinde ein Maß.** Falte einen Papierstreifen zweimal mittig. Ein Viertel heißt K. Gib beiden Werkstätten ein gleich langes Muster. [So vergleichst du die Kopien.](anfang.md#messen)
2. **Übermittle eine Länge.** Die erste Werkstatt will einen Faden von 13 K. Für die Stellen 8, 4, 2 und 1 schreibt sie **1101**. Die Einsen stehen bei 8, 4 und 1. [So entsteht die Zahl.](rechner.md#binärzahlen)
3. **Prüfe die Nachricht.** Ergänze rechts eine 1, damit die Anzahl aller Einsen gerade ist. Das ist der erste Zettel. Verändere für die anderen Zettel eine oder zwei Stellen. Gib der zweiten Werkstatt einen der drei Zettel. Kann sie erkennen, ob der Faden passen wird?

| Zettel | Was die zweite Werkstatt sieht | Was passiert |
| --- | --- | --- |
| 11011 | vier Einsen | Sie legt 13 K. |
| 01011 | drei Einsen | Sie bittet um Wiederholung. |
| 00011 | zwei Einsen | Sie legt 1 K. Der Fehler bleibt unbemerkt. |

[Wie das Prüfbit funktioniert](rechner.md#nachricht) · [Warum eine zweite Abschrift täuschen kann](gemeinschaft.md#quellen)

**Die letzte Probe.** Gib beiden Werkstätten den ersten Zettel, aber der zweiten ein doppelt so langes Muster. Beide lesen die Nachricht richtig. Lege ihre Fäden nebeneinander. Wo genau ging das Wissen verloren?

Und wenn die Fäden nur knapp voneinander abweichen? [Wann reicht die Messung für ein Urteil?](anfang.md#toleranz)

Wenn du nur eine Seite retten kannst, zeichne das Maß darauf, erkläre die Stellen und lege eine Aufgabe mit bekannter Lösung bei. [Dann spiele den Verlust dieser Seite durch.](gemeinschaft.md#bewahren)

## Die fünf Hefte

| Heft | Was du damit tun kannst | Direkt zu den Karten |
| --- | --- | --- |
| [I · Anfang](anfang.md) | Beobachtungen vergleichbar machen | [Zeichen](anfang.md#zeichen) · [Zählen](anfang.md#zählen) · [Messen](anfang.md#messen) · [Toleranz](anfang.md#toleranz) · [Maßstab](anfang.md#maßstab) · [Ausrichten](anfang.md#ausrichten) · [Zeit](anfang.md#zeit) · [Vergleichen](anfang.md#vergleichen) |
| [II · Versorgung](versorgung.md) | Wege und Lücken in einer Siedlung finden | [Wasser](versorgung.md#wasser) · [Hygiene](versorgung.md#hygiene) · [Ernte](versorgung.md#ernte) · [Vorrat](versorgung.md#vorrat) · [Wärme](versorgung.md#wärme) |
| [III · Werkstatt](werkstatt.md) | Vom Papierträger zum Schalter gelangen | [Stoffe](werkstatt.md#stoffe) · [Falten](werkstatt.md#falten) · [Hebel](werkstatt.md#hebel) · [Induktion](werkstatt.md#induktion) · [Schalten](werkstatt.md#schalten) |
| [IV · Rechner](rechner.md) | Information darstellen, übertragen und verarbeiten | [Binärzahlen](rechner.md#binärzahlen) · [Addition](rechner.md#addition) · [Nachricht](rechner.md#nachricht) · [Sortieren](rechner.md#sortieren) · [Lernen](rechner.md#lernen) · [Fehlalarme](rechner.md#fehlalarme) |
| [V · Gemeinschaft](gemeinschaft.md) | Entscheidungen hinterfragen und Fähigkeiten weitergeben | [Teilen](gemeinschaft.md#teilen) · [Vermitteln](gemeinschaft.md#vermitteln) · [Widerspruch](gemeinschaft.md#widerspruch) · [Flechten](gemeinschaft.md#flechten) · [Quellen](gemeinschaft.md#quellen) · [Bewahren](gemeinschaft.md#bewahren) |

**So liest du rückwärts.** Wähle eine Fähigkeit. Unter „Davor“ findest du die einfacheren Karten, auf denen die Erklärung aufbaut. Das ist ein möglicher Lernweg. Die tatsächliche Fertigung eines Generators etwa erfordert vieles, was hier noch fehlt.

**So liest du ohne Netz.** Die Hefte sind gewöhnlicher Text in Markdown. Kopiere den Ordner oder drucke einzelne Hefte aus. Die Übungen stehen vollständig im Text. Die externen Quellen sind verlinkt, ihre Volltexte liegen außerhalb dieser Sammlung.

Mit Node.js kannst du im Projektordner auch ein kleines Lesebuch mit allen Voraussetzungen für ein Ziel zusammenstellen. Jede Karte erscheint einmal. Ohne Ziel erhältst du alle Hefte.

```sh
node encyclopedia-universalis/lesepfad.mjs Nachricht > nachricht.md
node encyclopedia-universalis/lesepfad.mjs > universalis.md
```

## Was diese Ausgabe leistet

Erste deutsche Fassung vom 25. Dezember 2026 · KI-Entwurf zur fachlichen und praktischen Prüfung. Die Beispiele sind eigene Modelle, Rechnungen und Versuchsvorschläge. Die Quellen stützen den jeweils genannten Grundgedanken. Die Vermittlung an Menschen ohne Vorkenntnisse wurde noch nicht erprobt.

Die Hefte setzen eine gemeinsame Sprache oder jemanden zum Vorzeigen voraus. Für Notfälle, Behandlung und technische Freigaben braucht es qualifizierte Hilfe. Ein vollständiger Weg zur heutigen Zivilisation ist noch offen.

Veras [Wissensarchiv](../data/archive/README.md) bewahrt Quellenstände. Die [Methode](../docs/methode.md) erklärt, wie eine Aussage korrigiert wird. Die [Redaktion](redaktion.md) hält fest, welche Fähigkeiten fehlen und was beim Kürzen erhalten bleiben muss.

## English

**What would we need to teach each other to start again?** This first German edition follows a piece of string from a shared unit of length to a digital message. Try changing the unit while keeping every bit intact. The message passes the check and the two workshops still make different parts. Each lesson includes a small experiment, a counterexample, limits and sources. The collection is an AI-assisted draft with substantial gaps. [Return to Vera](../docs/en/README.md)

[Texte und Code weiterverwenden](../LICENSING.md) · Die verlinkten Fremdwerke behalten ihre jeweiligen Rechte.
