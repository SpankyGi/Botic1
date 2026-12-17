# Revisió local de la carta

Executeu `npm ci` i `npm run review`. El servidor escolta només a 127.0.0.1, al port 4193 per defecte. Es pot definir REVIEW_PORT. L’usuari de proves és `test` i la contrasenya de proves és `test-only-password`.

- Obriu `/ca/menus/#carta` i `/admin/` al mateix origen. També hi ha les versions es, en i fr.
- Les escriptures del panell passen pel codi d’Apps Script en memòria. En tornar a carregar la carta es veuen els canvis. Si reinicieu el servidor, es perden les edicions locals. Si cal, esborreu la memòria cau del lloc de proves.
- Les categories i els plats nous comencen ocults. Marqueu «Visible a la web» per publicar-los a la prova. Les categories buides s’ometen. Ocultar una categoria conserva els seus plats.
- Comproveu el preu, la nota, la disponibilitat de la carta i la combinació de carta i menú amb el restaurant. Als Word, les postres Bo.TiC 2026 indiquen gerds en català i maduixa en anglès. Cal validar la descripció abans de publicar.

## Validació

Executeu `node scripts/check-carta.mjs`, `node scripts/check-admin-backend.mjs`, `node scripts/check-admin-save.mjs` i `npm run build`.

## Integració posterior en una còpia del full

1. Creeu una còpia de proves amb un projecte d’Apps Script independent. Preserveu la versió existent. Reviseu les diferències amb `docs/bo-tic-admin.gs` i `docs/bo-tic-cms.gs` i incorporeu-hi els canvis. No executeu l’inicialitzador dels menús.
2. Executeu `node scripts/export-carta.mjs` després de la compilació. Genereu així l’instal·lador local a `dist-ssr/instal-lar-carta.gs`. La font és `src/data/carta.json`, també usada per a la primera càrrega i la versió estàtica.
3. Afegiu l’instal·lador només a la còpia. Definiu la propietat CARTA_TEST_SHEET_ID amb l’identificador de la còpia i executeu `installCartaOnCopy_` una vegada. Es crearan les pestanyes carta, categories_carta i plats_carta. El procés s’atura si ja existeix alguna de les tres. Retireu l’instal·lador i la propietat en acabar.
4. Verifiqueu el GET, els permisos, les altes i les edicions sobre la còpia abans de qualsevol integració real. Actualitzeu la font estàtica si hi ha correccions. La nova web necessita la nova API amb el camp carta. Un valor nul indica que està oculta.
