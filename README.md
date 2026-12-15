# Oliver Benjamin Bendtsen · Portfolio

Åbn `index.html` i din browser. Behold filerne og undermapperne samlet, hvis du flytter hjemmesiden. Siden bruger HTML, CSS og JavaScript og kan åbnes direkte fra mappen.

## Rediger siden

- `index.html` indeholder intro, trailer, Semester, Hobby, Om mig og Kontakt.
- `projekter/` indeholder de fire semesterprojekter og de to hobbyprojekter, Rune Rivals og ROSTATUS.
- `styles.css` indeholder farver, typografi, navigation og forsidens layout. `projekter.css` indeholder layoutet til cases.
- `portfolio.js` styrer projektvalg, billedgalleri, videobaggrund, animationer og kopiering af mailadressen.
- `assets/obb-keys.webp` og `assets/obb-mouse.webp` viser det specialbyggede tastatur og musen. `key-1.webp` og `key-2.webp` viser de to genvejstaster i nedtrykket position. Bevar placeringerne i `index.html`, hvis du skifter billederne. Den tidligere controller er gemt i `assets/obb-controller.webp` i Git.
- `assets/oliver-showreel-hd.mp4` og `assets/oliver-showreel-mobile.mp4` er versionerne af den 30 sekunder lange, lydløse videobaggrund. Den øvrige projektvideo, billederne og de lokale skrifter ligger i `assets/` og `fonts/`.
- `oliver-bendtsen.vcf` er kontaktkortet. Ret det sammen med kontaktsektionen, hvis e-mail eller telefon ændres.

## Interaktioner

- Brug 1 eller 2 på forsiden til at åbne henholdsvis Semester og Hobby. Genvejene kan slås fra i sidefoden.
- Før markøren ind over et projekt, eller brug Tab til at fokusere på det. På mindre skærme kan du bruge øjeknappen. Selve kortet åbner projektet. På projektsiderne kan du bladre med piletasterne og lukke billedvisningen med Escape.
- Baggrundsvideoen er fælles for introen og projekterne. Den sættes på pause uden for skærmen. Med reduceret bevægelse eller datasparetilstand vises et stillbillede i stedet.

## Søgemaskiner og AI-søgning

Hver af de syv sider har sin egen titel, beskrivelse, foretrukne webadresse og Open Graph-oplysninger. De officielle webadresser står i `sitemap.xml`, som der er et link til i `robots.txt`.

På forsiden står de tre spørgsmål om praktik i `#praktik`. Hvis du ændrer dem, skal du også rette de tilsvarende spørgsmål og svar i JSON-LD i `head`. I projektfilerne skal titel og indledning stemme med beskrivelsen af projektet i `CreativeWork`. SE RØDT er et gruppeprojekt. Alle siderne handler om Olivers portfolio.

## Udgivelse

Upload webfilerne med `index.html` direkte i `public_html`. Behold mapperne `assets`, `fonts` og `projekter` på samme niveau som forsiden. Udelad Git-mappen og denne vejledning ved udgivelse. Skift versionen i CSS- og JavaScript-links på alle syv sider, når du opdaterer filerne.

[Figma-designet](https://www.figma.com/design/yA8ZUBzLlYIGjxl2vESZRT?node-id=22-364)
