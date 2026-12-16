# Sonora

Interfață demonstrativă pentru descoperire muzicală, playlisturi și previzualizări audio. Aplicația este construită cu HTML, CSS și JavaScript simplu, fără build sau dependențe.

## Rulare locală

Deschide `index.html` în browser sau pornește un server static din directorul proiectului, de exemplu:

```sh
python3 -m http.server 8000
```

Apoi accesează `http://localhost:8000`.

## Publicare

Workflow-ul `.github/workflows/pages.yml` publică automat site-ul pe GitHub Pages la fiecare push pe `main`. La prima publicare, activează o dată **Settings → Pages → Build and deployment → Source: GitHub Actions**. Integrarea acestei sesiuni nu are permisiunea de a schimba setările Pages ale repository-ului. După activare și deploy, adresa site-ului este `https://iulicgrigoras-afk.github.io/music-player/`.

## Funcționalități

- Căutare după titlu, interpret sau gen și filtrare pe genuri.
- Redare, pauză, volum, derulare, piesa următoare/anterioară, shuffle și repeat.
- Creare playlisturi și salvarea playlisturilor și pieselor apreciate în `localStorage`.
- Panou demonstrativ pentru adăugarea și eliminarea pieselor din catalog.
- Interfață adaptivă pentru desktop și mobil, în limba română.

Catalogul inițial folosește artiști fictivi și fișiere audio de exemplu de la SoundHelix. Datele administrate și playlisturile sunt locale browserului, nu sunt partajate între utilizatori. Modul de administrator este doar o simulare vizuală și **nu oferă autentificare sau control de acces**.

## Pentru lansare publică

Aceasta nu este încă o platformă completă de streaming. Redarea pieselor integrale din catalogul oricărui interpret necesită acorduri și licențe deținute de serviciu, plus un furnizor de streaming autorizat. Înainte de lansarea publică, înlocuiește datele demonstrative și adresele audio cu surse pentru care ai drepturi și implementează autentificare, roluri de administrator, API și stocare pe server. Nu expune operațiuni administrative în client fără verificare pe server.
