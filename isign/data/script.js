/* Sprechtext. Eine Quelle für die Notizen in der Präsentation (Taste N) und für text.html.
   Jede Folie: id, Titel, Teil, Richtzeit in Sekunden, Schritte.
   Schritt 0 ist der Zustand direkt nach dem Wechsel auf die Folie, jeder weitere Schritt ist ein Druck auf die Leertaste.
   say = gesprochener Text, do = Regieanweisung. */
window.DECK = [
  { id: "start", title: "Startbild", part: 0, time: 0, steps: [
    { do: "Schwarzes Bild. Warten, bis es ruhig ist. Blick ins Publikum. Dann Leertaste." }
  ]},

  { id: "stille", title: "Der Einstieg", part: 1, time: 25, steps: [
    { say: "Stellt euch vor, ihr habt etwas Wichtiges zu sagen. Beim Arzt, in der Schule oder einfach beim Bäcker. Ihr wisst genau, was ihr sagen wollt.", do: "Ruhig und langsam sprechen." },
    { say: "Und niemand versteht euch.", do: "Die Tonlinie wird flach. Danach drei Sekunden gar nichts sagen." }
  ]},

  { id: "zahl80", title: "80.000", part: 1, time: 25, steps: [
    { say: "Für rund 80.000 Menschen in Deutschland ist das kein Gedankenspiel. Es ist ihr Alltag. So viele Menschen bei uns sind gehörlos.", do: "Die Zahl zählt hoch. Erst sprechen, wenn sie steht." },
    { say: "Und jeden Tag kommen im Schnitt zwei gehörlose Kinder zur Welt. Das sind mehr als 700 im Jahr." }
  ]},

  { id: "familie", title: "9 von 10", part: 1, time: 25, steps: [
    { say: "Was viele nicht wissen: Mehr als neun von zehn Kindern mit Hörbehinderung haben hörende Eltern." },
    { say: "Und die meisten dieser Eltern können keine Gebärdensprache. Das heißt, eine Familie sitzt am selben Tisch und spricht zwei verschiedene Sprachen. Stellt euch das beim Abendessen vor: Alle reden durcheinander, und ein Kind sitzt daneben und versteht kein Wort." }
  ]},

  { id: "alltag", title: "Mias Tag", part: 1, time: 50, steps: [
    { say: "Stellt euch Mia vor. Mia haben wir uns ausgedacht, aber ihren Tag erleben viele. Sie ist 16 und gehörlos." },
    { say: "Morgens beim Bäcker zeigt sie mit dem Finger auf das, was sie möchte. Die Nachfrage der Verkäuferin versteht sie nicht." },
    { say: "Mittags beim Arzt. Ohne Dolmetscher versteht sie nicht, was er ihr erklärt." },
    { say: "Nachmittags hat sie ein Vorstellungsgespräch. Dafür braucht sie einen Dolmetscher. Der kostet rund 85 Euro pro Stunde, und es gibt viel zu wenige." },
    { say: "Jetzt denkt ihr vielleicht: Dann schreibt sie es eben auf. Aber Gebärdensprache ist eine eigene Sprache mit eigener Grammatik. Deutsch ist für viele Gehörlose wie eine Fremdsprache. Studien zufolge tun sich 60 bis 80 Prozent mit dem Lesen schwer." }
  ]},

  { id: "wende", title: "Die Wende", part: 1, time: 12, steps: [
    { say: "Zwei Welten, die sich jeden Tag begegnen. Und keine gemeinsame Sprache.", do: "Kurze Pause." },
    { say: "Bis jetzt.", do: "Nur diese zwei Wörter. Dann Leertaste." }
  ]},

  { id: "reveal", title: "iSign Glass", part: 2, time: 45, steps: [
    { say: "Angefangen hat alles mit einer Bleistiftskizze. Unsere Frage war: Was wäre, wenn eine ganz normale Brille Gebärden verstehen könnte?", do: "Die Skizze zeichnet sich von selbst, etwa sechs Sekunden. Währenddessen sprechen." },
    { say: "Das ist unsere Antwort. iSign Glass.", do: "Aus der Skizze wird das Produkt. Kurz wirken lassen. Wer mag, stellt hier die Gruppe vor." },
    { say: "Eine Brille, die Gebärdensprache sieht, versteht und laut ausspricht. Und sie sieht aus wie jede andere Brille. Das war uns von Anfang an wichtig. Niemand soll angestarrt werden, nur weil er ein Hilfsmittel trägt." }
  ]},

  { id: "prinzip", title: "Das Prinzip", part: 2, time: 45, steps: [
    { say: "iSign besteht aus zwei Geräten, einer Brille und einer Uhr. Zusammen übersetzen sie ein Gespräch in beide Richtungen." },
    { say: "Richtung eins: Mia gebärdet. Die Kameras der Brille sehen ihre Hände, eine KI übersetzt, und der Lautsprecher spricht den Satz laut aus." },
    { say: "Richtung zwei: Ihr Gegenüber antwortet. Die Mikrofone nehmen das auf, die KI übersetzt zurück, und auf Mias Uhr gebärdet ein Avatar die Antwort." },
    { say: "Das passiert in Echtzeit, also fast ohne Verzögerung. Ohne Handy in der Hand, ohne Dolmetscher, ohne Zettel. Beide Hände bleiben frei zum Gebärden." }
  ]},

  { id: "aufbau", title: "Der Aufbau", part: 2, time: 75, steps: [
    { say: "Schauen wir uns die Brille genauer an. Von außen sieht man nichts. Aber in ihr steckt eine Menge Technik." },
    { say: "Vorne sitzen zwei Kameras. Sie sehen die Hände, die Finger und auch das Gesicht. Die Mimik gehört in der Gebärdensprache nämlich zur Grammatik." },
    { say: "Unten im Rahmen liegt die Sensorleiste. Sie misst, wie weit jede Hand entfernt ist. Deshalb erkennt die Brille Gebärden auch direkt vor dem Körper und sogar im Dunkeln." },
    { say: "Vier Mikrofone hören gezielt auf die Person, die vor einem steht. Der Lärm im Hintergrund wird herausgefiltert." },
    { say: "Der Lautsprecher im linken Bügel spricht den übersetzten Satz. Die Stimme sucht man sich selbst aus." },
    { say: "Im linken Bügel sitzt auch der KI-Chip. Er übersetzt direkt in der Brille. Das geht ohne Internet, und kein Bild verlässt das Gerät." },
    { say: "Und der rechte Bügel? Der ist der Akku. Dazu zeigen wir euch jetzt mehr." }
  ]},

  { id: "akku", title: "Der Akku", part: 2, time: 45, steps: [
    { say: "Das war unsere zweite Skizze. Kameras und KI brauchen viel Strom. Und was nützt die beste Brille, wenn sie mitten im Gespräch ausgeht?", do: "Die Skizze zeichnet sich, etwa vier Sekunden." },
    { say: "Unsere Lösung heißt Click, Swap, Go. Der rechte Bügel ist der Akku, und er hält magnetisch." },
    { say: "Ist er leer, zieht man ihn ab und klickt einen vollen an. Das dauert drei Sekunden.", do: "Der Bügel wird getauscht und rastet ein." },
    { say: "Ein Bügel hält sechs Stunden. Zwei Ersatzbügel laden im Etui. Der linke Bügel bleibt immer fest, denn dort sitzt die ganze Technik." }
  ]},

  { id: "watch", title: "iSign Watch", part: 2, time: 45, steps: [
    { say: "Zur Brille gehört ein zweites Gerät.", do: "Die Skizze zeichnet sich, etwa vier Sekunden." },
    { say: "Die iSign Watch. Warum eine Uhr? Weil man sie immer im Blick hat und kein Handy aus der Tasche holen muss." },
    { say: "Sie zeigt, was andere sagen. Als Gebärdensprache, mit einem Avatar. Dazu gibt es Untertitel für alle, die lieber mitlesen. Die Uhr vibriert, wenn man angesprochen wird. Und sie warnt bei Geräuschen, die man sonst nicht mitbekommt: Türklingel, Hupe oder Feueralarm." }
  ]},

  { id: "demo", title: "Beim Bäcker", part: 2, time: 40, steps: [
    { say: "Erinnert ihr euch an Mia beim Bäcker? So läuft das mit iSign." },
    { say: "Mia gebärdet ihre Bestellung. Und die Brille sagt:", do: "Den Satz auf der Folie vorlesen oder kurz stehen lassen." },
    { say: "Die Verkäuferin fragt nach. Auf Mias Uhr gebärdet der Avatar die Frage." },
    { say: "Mia antwortet, die Brille spricht." },
    { say: "Kein Zettel, kein Dolmetscher, kein Zeigen. Einfach ein Gespräch. So, wie es für uns selbstverständlich ist." }
  ]},

  { id: "test", title: "Der Alltagstest", part: 3, time: 40, steps: [
    { say: "Wir haben uns gefragt: Was kann im Alltag alles schiefgehen?" },
    { say: "Der Akku ist leer? Bügel tauschen. Kein Internet? Braucht die Brille nicht. Es regnet? Sie ist wasserdicht." },
    { say: "Es ist laut? Die Mikrofone filtern das heraus. Es ist dunkel? Die Sensorleiste sieht mit Infrarot. Und der Datenschutz? Sobald die Kamera läuft, leuchtet vorne ein Licht. Gespeichert wird nichts." }
  ]},

  { id: "preis", title: "Der Preis", part: 3, time: 40, steps: [
    { say: "Bleibt die wichtigste Frage: Was kostet das?" },
    { say: "Zum Vergleich: Ein Gebärdensprachdolmetscher kostet rund 85 Euro. Pro Stunde." },
    { say: "iSign Glass kostet 899 Euro, die Watch 299. Zusammen im Set 1.099 Euro." },
    { say: "Das ist so viel wie 13 Stunden Dolmetscher. Nur dass iSign jeden Tag dabei ist. Jahrelang." }
  ]},

  { id: "kasse", title: "Die Krankenkasse", part: 3, time: 45, steps: [
    { say: "Trotzdem ist das viel Geld, und nicht jede Familie kann sich das leisten. Deshalb haben wir einen Plan: Die Krankenkasse zahlt." },
    { say: "Hörgeräte sind in Deutschland schon heute ein Hilfsmittel, das die Kasse übernimmt." },
    { say: "Genau diese Anerkennung wollen wir für iSign. Dafür stellt der Hersteller einen Antrag beim Spitzenverband der Krankenkassen." },
    { say: "Klappt das, verschreibt der Arzt iSign wie ein Hörgerät. Betroffene zahlen dann nur noch die gesetzliche Zuzahlung. Das sind aktuell höchstens zehn Euro. Denn sich verständigen zu können ist kein Luxus. Es ist ein Grundbedürfnis." }
  ]},

  { id: "vision", title: "Die Vision", part: 3, time: 25, steps: [
    { say: "Und Deutschland ist erst der Anfang. Weltweit sind rund 70 Millionen Menschen gehörlos. Sie nutzen über 300 verschiedene Gebärdensprachen." },
    { say: "iSign startet mit der Deutschen Gebärdensprache. Jede weitere Sprache kommt per Update dazu. Unser Ziel ist, dass irgendwann niemand mehr darüber nachdenken muss, ob er verstanden wird." }
  ]},

  { id: "schluss", title: "Der Schluss", part: 3, time: 30, steps: [
    { say: "Am Anfang haben wir euch gebeten, euch etwas vorzustellen: Ihr sagt etwas, und niemand versteht euch.", do: "Die flache Linie vom Anfang ist wieder da." },
    { say: "Mit iSign wird aus dieser Stille ein Gespräch.", do: "Die Linie wird wieder lebendig." },
    { say: "iSign. Hear what hands say. Vielen Dank. Wir freuen uns auf eure Fragen." }
  ]},

  { id: "quellen", title: "Quellen", part: 0, time: 0, steps: [
    { do: "Nur zeigen, wenn nach den Quellen gefragt wird." }
  ]}
];
