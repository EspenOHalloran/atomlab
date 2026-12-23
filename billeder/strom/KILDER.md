# Bordet i Strøm og magneter fra Blender: kilder

Alt i mappen er lavet af `lav_bord.py` i Blender 5.3.1 (Python-pakken `bpy`) med Pillow, NumPy og OpenEXR. Ingen færdige modeller, billeder eller teksturer er hentet, så der er ingen andres licens. Skriften på skiven er Liberation Serif Bold (SIL Open Font License).

| Fil | Hvad |
|---|---|
| `bord.glb` | Formerne (16 dele, også elektromagnetens stativ og søm). I hvert punkt: bagt lys og skygge (soklerne, skiven) eller tone og AO (metal, lak) |
| `trae.webp`, `trae-flade.webp` | Bordets farve. Overfladen: normaler (rød, grøn) og hvor ru den er (blå) |
| `lys.webp`, `lys-tom.webp` | Rummets bagte lys på bordet, uden lampens direkte lys. Den anden er bordet uden noget på (når spolen eller møllen står der) |
| `skygger.webp` | Lampens bagte skygger: rød fra det faste, grøn fra batteriet, blå fra stativerne |
| `kontakt.webp` | Mørket, hvor tingene rører bordet: rød batteriet, grøn stativerne, blå det faste |
| `skive.webp`, `batteri.webp` | Kompassets skive (alfa: messing) og batteriets papir |
| `rum.webp` | Rummet, som metallet spejler: et værelse med store, bløde lyskilder. De er kun i spejlingen, ikke i det bagte lys |
| `bord-lille.glb`, `*-lille.webp` | Mindre udgaver til tablet og telefon (`LAV_KVALITET`). Modellen har færre punkter i de runde former |
