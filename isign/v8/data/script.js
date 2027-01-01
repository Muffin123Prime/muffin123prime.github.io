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
    { say: "Und niemand versteht euch.", do: "Die Linie wird flach. Danach drei Sekunden gar nichts sagen." }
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

  { id: "idee", title: "Wie wir auf die Idee kamen", part: 1, time: 35, steps: [
    { say: "Wie sind wir überhaupt auf dieses Thema gekommen?" },
    { say: "Das Oberthema aller Präsentationen ist Kommunikation. Die meisten denken dabei an Handys, an Social Media oder an Fremdsprachen." },
    { say: "Wir haben uns etwas anderes gefragt: Wer kann eigentlich nicht einfach mitreden?" },
    { say: "So sind wir auf gehörlose Menschen gekommen. Für sie ist ein ganz normales Gespräch mit Hörenden jeden Tag eine Hürde." },
    { say: "Daraus wurde unsere Aufgabe: Was würde ihnen im Alltag wirklich helfen?" }
  ]},

  { id: "leitfrage", title: "Die Leitfrage", part: 1, time: 20, steps: [
    { say: "Und so heißt unsere Leitfrage: Wie kann Technik gehörlosen und hörenden Menschen helfen, im Alltag ohne Dolmetscher miteinander zu sprechen?", do: "Die Frage langsam vorlesen." },
    { say: "Beantworten können wir sie jetzt noch nicht. Das machen wir am Ende." }
  ]},

  { id: "faktoren", title: "Was uns wichtig war", part: 1, time: 50, steps: [
    { say: "Bevor wir irgendetwas entworfen haben, haben wir aufgeschrieben, was eine Lösung können muss. Fünf Dinge waren uns wichtig." },
    { say: "Erstens: Sie muss unauffällig sein. Niemand soll angestarrt werden, nur weil er ein Hilfsmittel benutzt." },
    { say: "Zweitens: Die Hände müssen frei bleiben. Wer gebärdet, braucht beide Hände. Ein Handy in der Hand geht also nicht." },
    { say: "Drittens: Sie muss in beide Richtungen funktionieren. Verstehen und verstanden werden." },
    { say: "Viertens: Sie muss den Alltag aushalten. Den ganzen Tag, auch ohne Internet." },
    { say: "Und fünftens: Sie muss bezahlbar sein. Hilfe darf kein Luxus sein." },
    { say: "Also haben wir überlegt: Was sieht genau das, was man selbst sieht, und lässt dabei beide Hände frei?", do: "Kurze Pause. Das Publikum darf raten." }
  ]},

  { id: "schon", title: "Gibt es das nicht schon?", part: 1, time: 15, steps: [
    { say: "Jetzt fragt ihr euch vielleicht: Gibt es so etwas nicht längst?", do: "Als echte Frage ins Publikum stellen. Zwei Sekunden warten." },
    { say: "Wir haben nachgeschaut. Und wir haben vier Dinge gefunden, die es wirklich schon gibt.", do: "Die Suche tippt sich von selbst. Warten, bis alle vier Bilder da sind." }
  ]},

  { id: "markt1", title: "Untertitel-Brillen", part: 1, time: 24, steps: [
    { say: "Erstens: Untertitel-Brillen. Die gibt es zum Beispiel von XRAI oder von Meta. Wenn jemand spricht, erscheint der Satz als Text im Brillenglas.", do: "Im rechten Glas läuft der Text mit. Kurz wirken lassen." },
    { say: "Aber: Gebärden verstehen diese Brillen nicht. Antworten kann man damit also nicht. Und bei Meta gibt es die Untertitel bisher nur auf Englisch.", do: "Die Hände gebärden, das Glas bleibt leer." }
  ]},

  { id: "markt2", title: "Gebärden-Avatare", part: 1, time: 22, steps: [
    { say: "Zweitens: Gebärden-Avatare. Rund 50 deutsche Städte und Gemeinden lassen ihre Webseite von einer Figur in Gebärdensprache übersetzen.", do: "Die Figur gebärdet immer den Satz, der gerade markiert ist." },
    { say: "Aber: Das geht nur in eine Richtung. Die Figur zeigt Gebärden, sie versteht keine. Für ein Gespräch ist das nicht gedacht.", do: "Mias Antwort kommt nicht an." }
  ]},

  { id: "markt3", title: "Dolmetscher per Video", part: 1, time: 24, steps: [
    { say: "Drittens: Dolmetscher per Video, zum Beispiel bei Tess. Da übersetzt ein echter Mensch am Bildschirm. Das ist richtig gut und kostet nur 14 Cent pro Minute.", do: "Mal gebärdet Mia, mal spricht die Praxis. Die Dolmetscherin übersetzt in beide Richtungen." },
    { say: "Aber: Der Dienst ist fürs Telefonieren gedacht. Und man braucht dafür Handy, Kamera und Internet. Beim Bäcker hilft das nicht.", do: "Jetzt bleibt nur das Telefonat hell." }
  ]},

  { id: "markt4", title: "Gebärden-Erkennung", part: 1, time: 24, steps: [
    { say: "Viertens: Technik, die Gebärden erkennt. Google kann das seit Sommer 2026 auf dem Pixel 11. Man gebärdet in die Kamera, und das Handy schreibt den Text.", do: "Die Kamera findet die Punkte in der Hand. Dann erscheint der Text." },
    { say: "Aber: Bisher klappt das nur von der amerikanischen Gebärdensprache ins Englische. Und nur in diese eine Richtung." }
  ]},

  { id: "fazit", title: "Unser Fazit", part: 1, time: 14, steps: [
    { say: "Das ist unser Fazit. Jede dieser Lösungen löst ein Stück.", do: "Die vier Zeilen erscheinen nacheinander. Kurz warten." },
    { say: "Aber keine kann das ganze Gespräch. In beide Richtungen, auf Deutsch und mit freien Händen.", do: "Kurze Pause. Dann weiter zur Wende." }
  ]},

  { id: "wende", title: "Die Wende", part: 1, time: 12, steps: [
    { say: "Zwei Welten, die sich jeden Tag begegnen. Und keine gemeinsame Sprache.", do: "Kurze Pause." },
    { say: "Bis jetzt.", do: "Nur diese zwei Wörter. Licht wandert über die Brille. Kurz wirken lassen, dann Leertaste." }
  ]},

  { id: "reveal", title: "iSign Glass", part: 2, time: 45, steps: [
    { say: "Unsere Antwort war eine Brille. Angefangen hat sie als Bleistiftskizze. Die Idee dahinter: Was wäre, wenn eine ganz normale Brille Gebärden verstehen könnte?", do: "Die Skizze zeichnet sich von selbst, etwa sechs Sekunden. Währenddessen sprechen." },
    { say: "Das ist unsere Antwort. iSign Glass.", do: "Aus der Skizze wird das Produkt. Kurz wirken lassen. Wer mag, stellt hier die Gruppe vor." },
    { say: "Eine Brille, die Gebärdensprache sieht, versteht und laut ausspricht. Und sie sieht aus wie jede andere Brille. Damit ist unser erster Punkt schon erfüllt: Sie ist unauffällig." }
  ]},

  { id: "rundum", title: "Rundumsicht in 3D", part: 2, time: 25, steps: [
    { say: "Hier seht ihr die Brille einmal von allen Seiten. Vorne sitzen die beiden Kameras, unten die Sensorleiste. Von der Seite seht ihr die Bügel, in denen die Technik steckt.", do: "Die Brille dreht sich von selbst. Eine Runde dauert 9 Sekunden. Ruhig eine ganze Runde abwarten." }
  ]},

  { id: "prinzip", title: "Das Prinzip", part: 2, time: 45, steps: [
    { say: "iSign besteht aus zwei Geräten, einer Brille und einer Uhr. Zusammen übersetzen sie ein Gespräch in beide Richtungen." },
    { say: "Richtung eins: Mia gebärdet. Die Kameras der Brille sehen ihre Hände, eine KI übersetzt, und der Lautsprecher spricht den Satz laut aus." },
    { say: "Richtung zwei: Ihr Gegenüber antwortet. Die Mikrofone nehmen das auf, die KI übersetzt zurück, und auf Mias Uhr gebärdet ein Avatar die Antwort." },
    { say: "Das passiert in Echtzeit, also fast ohne Verzögerung. Ohne Handy in der Hand, ohne Dolmetscher, ohne Zettel. Beide Hände bleiben frei zum Gebärden." }
  ]},

  { id: "aufbau", title: "Der Aufbau", part: 2, time: 75, steps: [
    { say: "Schauen wir uns die Brille genauer an. Von außen sieht man nichts. Aber in ihr steckt eine Menge Technik.", do: "Danach fährt die Kamera bei jedem Klick zum nächsten Teil. Erst klicken, dann sprechen." },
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

  { id: "entstehung", title: "Die Entstehung", part: 2, time: 30, steps: [
    { say: "Ein kurzer Blick zurück: So ist iSign entstanden. Am Anfang stand nur das Wort Kommunikation. Dann kamen die Recherche und unsere Leitfrage. Danach entstanden die ersten Skizzen für die Brille, den Akku und die Uhr. Aus den Skizzen wurden Produktbilder. Und am Ende ein 3D-Modell, das man drehen kann.", do: "Die vier Bilder erscheinen nacheinander von selbst. Sagt hier offen, womit ihr gearbeitet habt, zum Beispiel mit KI-Werkzeugen für Bilder und Website." }
  ]},

  { id: "test", title: "Der Alltagstest", part: 3, time: 40, steps: [
    { say: "Wir haben uns gefragt: Was kann im Alltag alles schiefgehen?" },
    { say: "Der Akku ist leer? Bügel tauschen. Kein Internet? Braucht die Brille nicht. Es regnet? Sie ist wasserdicht." },
    { say: "Es ist laut? Die Mikrofone filtern das heraus. Es ist dunkel? Die Sensorleiste sieht mit Infrarot. Und der Datenschutz? Sobald die Kamera läuft, leuchtet vorne ein Licht. Gespeichert wird nichts." }
  ]},

  { id: "vergleich", title: "Und iSign?", part: 3, time: 32, steps: [
    { say: "Erinnert ihr euch an die vier Lösungen vom Anfang? Jede hatte einen Haken. Und iSign?", do: "Die vier Lücken stehen noch einmal da." },
    { say: "Die Brille versteht Gebärden.", do: "Bei jedem Klick rollt eine Zeile um. Erst klicken, dann sprechen." },
    { say: "Und es geht in beide Richtungen. Die Brille versteht Gebärden, die Uhr zeigt sie." },
    { say: "iSign funktioniert im direkten Gespräch, nicht nur am Telefon. Und die Hände bleiben dabei frei." },
    { say: "Und wir starten mit der Deutschen Gebärdensprache." },
    { say: "Fairerweise muss man sagen: Die anderen kann man heute schon kaufen, iSign ist noch ein Konzept. Aber genau diese Lücke soll es schließen." }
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
    { say: "Klappt das, verschreibt der Arzt iSign wie ein Hörgerät. Betroffene zahlen dann nur noch die gesetzliche Zuzahlung. Das sind aktuell höchstens zehn Euro. Denn sich verständigen zu können ist kein Luxus. Es ist ein Grundbedürfnis.", do: "Der Preis zählt auf 10 Euro herunter." }
  ]},

  { id: "marketing", title: "Die Vermarktung", part: 3, time: 50, steps: [
    { say: "Ein gutes Produkt verkauft sich nicht von allein. Wie würden wir iSign also vermarkten?" },
    { say: "Zuerst die Frage: Für wen? Für gehörlose Menschen natürlich. Aber auch für ihre Familien. Und für Schulen, Arztpraxen und Behörden, die mit Gehörlosen sprechen wollen." },
    { say: "Dann der klassische Marketing-Mix. Produkt und Preis kennt ihr schon: Brille und Uhr für 1.099 Euro, am besten bezahlt von der Krankenkasse." },
    { say: "Zum Vertrieb: Eine Brille muss man anprobieren. Deshalb gibt es iSign nicht nur online, sondern auch beim Hörakustiker. Davon gibt es in Deutschland über 7.500 Geschäfte." },
    { say: "Und zur Werbung: Wir werben mit Gehörlosen, nicht über sie. Das heißt Videos in Gebärdensprache mit Untertiteln. Und gehörlose Menschen sind die Gesichter der Marke." }
  ]},

  { id: "launch", title: "Die Markteinführung", part: 3, time: 40, steps: [
    { say: "Und so würden wir iSign auf den Markt bringen. In vier Schritten." },
    { say: "Schritt eins ist eine Testphase. Hundert gehörlose Testerinnen und Tester probieren iSign im Alltag aus, zusammen mit den Gehörlosenverbänden. Ihre Kritik fließt ins Produkt." },
    { say: "Schritt zwei ist der Marktstart. Dafür haben wir uns ein besonderes Datum ausgesucht: den 23. September. Das ist der Internationale Tag der Gebärdensprachen." },
    { say: "Schritt drei ist die Aufnahme ins Hilfsmittelverzeichnis. Dann gibt es iSign auf Rezept." },
    { say: "Und Schritt vier: Europa und die Welt. Denn das Problem gibt es überall." }
  ]},

  { id: "vision", title: "Die Vision", part: 3, time: 25, steps: [
    { say: "Wie groß dieser letzte Schritt ist, zeigt eine Zahl. Weltweit sind rund 70 Millionen Menschen gehörlos. Sie nutzen über 300 verschiedene Gebärdensprachen." },
    { say: "iSign startet mit der Deutschen Gebärdensprache. Jede weitere Sprache kommt per Update dazu. Unser Ziel ist, dass irgendwann niemand mehr darüber nachdenken muss, ob er verstanden wird." }
  ]},

  { id: "antwort", title: "Die Antwort auf die Leitfrage", part: 3, time: 40, steps: [
    { say: "Damit kommen wir zurück zu unserer Leitfrage vom Anfang: Wie kann Technik gehörlosen und hörenden Menschen helfen, im Alltag ohne Dolmetscher miteinander zu sprechen?" },
    { say: "Unsere Antwort: indem sie übersetzt. Und zwar in beide Richtungen." },
    { say: "Die Brille macht Gebärden hörbar. Die Uhr macht Sprache sichtbar. Und die Krankenkasse macht es bezahlbar." },
    { say: "Wir wollen ehrlich sein: Noch ist iSign eine Idee. Aber die Technik dafür entsteht gerade. Forschende haben 2026 schon Ringe gezeigt, die Gebärden in Echtzeit in Text übersetzen. Wir glauben, dass eine Brille wie iSign in ein paar Jahren möglich ist.", do: "Hier passt auch ein Satz von euch: Was lief im Projekt gut, was war schwierig?" }
  ]},

  { id: "schluss", title: "Der Schluss", part: 3, time: 30, steps: [
    { say: "Ganz am Anfang haben wir euch gebeten, euch etwas vorzustellen: Ihr sagt etwas, und niemand versteht euch.", do: "Die flache Linie vom Anfang ist wieder da." },
    { say: "Mit iSign wird aus dieser Stille ein Gespräch.", do: "Die Linie wird wieder lebendig." },
    { say: "iSign. Hear what hands say. Vielen Dank. Wir freuen uns auf eure Fragen." }
  ]},

  { id: "quellen", title: "Quellen", part: 0, time: 0, steps: [
    { do: "Nur zeigen, wenn nach den Quellen gefragt wird." }
  ]},

  { id: "quellen2", title: "Quellen zum Marktvergleich", part: 0, time: 0, steps: [
    { do: "Nur zeigen, wenn nach den Quellen zum Marktvergleich gefragt wird." }
  ]}
];
