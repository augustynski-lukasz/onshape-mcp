# 429 na /features — rozpoznanie i co dalej

**Cel**: odróżnić „zły payload" od „wyczerpany budżet" w jednym wywołaniu, zamiast zgadywać
i dobijać limit ponawianiem.

**Kiedy używać**: gdy narzędzie „wisi" minutami albo wraca `Too many requests`.

## Trzy liczniki, które trzeba rozróżnić

| Licznik | Gdzie sprawdzić | Znaczenie |
| --- | --- | --- |
| roczna pula konta | metadata MCP → `get_api_usage` | Free: 2 500 na rok; po wyczerpaniu **402**, nie 429 |
| okno per endpoint | nagłówek `X-Rate-Limit-Remaining` | ile zostało **temu** endpointowi w jego oknie |
| podział odczyt/zapis w `/features` | jw. | odczyt ≈ **100 na dobę**, zapisy znacznie więcej |

## Rozpoznanie

```bash
set -a; . /home/hermes/mcp/onshape-rest/server.env; set +a
curl -s -o /dev/null -D - -u "$ONSHAPE_ACCESS_KEY:$ONSHAPE_SECRET_KEY" \
  "https://cad.onshape.com/api/partstudios/d/<did>/w/<ws>/e/<eid>/features" \
  | grep -iE '^(HTTP|retry-after|x-rate-limit)'
```

- `200` + `x-rate-limit-remaining: 88` → budżet jest, problem leży w payloadzie.
- `429` + `retry-after: 69905` → okno wyczerpane; **żadne ponawianie tego nie skróci**.
- `429` na `/features`, ale `200` na `/users/sessioninfo` i `/documents/.../elements`
  → to nie blokada konta, tylko budżet tego endpointu.

## Co robić

1. Odczekać do końca okna (`Retry-After` podaje sekundy).
2. Ograniczyć odczyty: `validate: false` + jeden `measure` na końcu budowy zamiast walidacji
   po każdej cesze.
3. Jedna budowa = jeden skrypt (dziesiątki zapisów są tanie), a nie kilkanaście osobnych prób.
4. Nie używać `GET /features` do „sprawdzenia, czy już działa".

## Pułapki

- Serwer MCP ponawia 429 z backoffem, więc wyczerpany budżet wygląda jak **zawieszenie** na
  kilka minut — to nie błąd forka.
- Odpowiedzi 4xx **nie** liczą się do puli rocznej, ale nadal obciążają okno endpointu.
- Okno jest liczone per konto, niezależnie od tego, czy wywołanie idzie z klucza API, OAuth,
  czy z sesji przeglądarki (sprawdzone: 429 również w konsoli przeglądarki).

## Sprawdzone

- 2026-12-11: seria buildów wyczerpała odczyt; `retry-after: 69905` (~19 h 25 min).
- 2026-12-12 po 07:42: `200`, `x-rate-limit-remaining: 100`; po 12 odczytach — 88.
- Tego samego dnia ~60 zapisów (`POST /features`) przeszło bez ani jednego 429.
