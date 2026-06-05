Dzień dobry, bążur and hello. Witam w jakże pięknej i bardzo dopracowanej dokumentacji do projektu pt. NieznajomyDoktor. To, że repo sie nazywa inaczej wynika z prostego faktu, iż jest to trzecie repozytorium zawierające ten projekt. 
<br>
---
## Jak to sie odpala:
Projekt jest zdockeryzowany, jak miał być, więc powinno wystarczyć pobranie zipa, wypakowanie folderu "full doktor" i w terminalu owego folderu wpisane komendy: **docker compose up --build** (build dla bezpieczeństwa, bo docker lubi nie działać jak powinien, a przynajmniej mnie) potem wchodzimy na **localhost:3000** i wszystko powinno śmigać.

## Testowanie:
Na potrzeby testów najlepiej brać dane które są defaultowo z backendu, bo te będą na 100% działać, mamy więc dwóch użytkowników pacjenta i lekarza:

### Pacjent z emailem bob@gmail.com 
### Lekarz z emailem alice@gmail.com 
#### Hasło to samo dla obu: 153753aB!

Cała reszta pól potrzebnych do testowania jest ładnie podpisana.

Może nasuwać się pytanie, dlaczego oni, dlaczego nie lepiej stworzyć własnych, a odpowiedz na to pytanie tutaj niżej:

## Co działa a co nie, czyli projekt ma bipolar:

| Część projektu | Działa? |
|--------------------|--------|
| Rejestracja  | Za n-tym kliknięciem przycisku rejestruj |
| Logowanie | Dla wyżej wymienionych użytkowników bezbłędnie, dla samodzielnie zarejestrowanych raczej nie (owszem to raczej moja wina) |
| Style | Jak najbardziej |
| Rejestracja lokalizacji | Działało, przestało, wtf |
| Tworzenie specjalizacji | Istnieje |
| Dodawanie harmonogramu | Działało, przestało bo jest dependent na location |
| Umawianie wizyty | Działało, przestało, jw |
| Autoryzacja maili | Nie mam pojecia zapomniałam o tym |
| Wgląd w umówione wizyty | Jak najbardziej był |
| Get lekarzy | Działało, przestało, powód ten sam |

## Finalne wnioski z projektu:
Nienawidze Dockera, nienawidze Javy, mam dosyć błedów związanych z autoryzacją, jeśli przed 17 nie zacznie działać jak powinno to sie poddaje i będzie co jest bo inaczej nie zdam egzaminu marnując czas na ten absolute mess. Ja tylko chce ten 1 punkt żeby zdać klasę, i opcjonalnie przeżyć do wakacji, pozdrawiam cieplutko. 

I jeśli są jakieś pytania to oczywiście prosze śmiało pytać.

#### P.S. Nie zaczeło działać, zostaje jak jest, mam dość :3
