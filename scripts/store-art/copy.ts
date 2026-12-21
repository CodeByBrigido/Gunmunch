/**
 * Poster headlines for the Google Play listings: the 10 most spoken
 * languages that the game itself supports (Arabic and Bengali are left out
 * because the game has no Arabic or Bengali text). Content names (worlds,
 * bosses) stay in English, as in the game.
 */
export const STORE_LANGS = ['en', 'pt', 'es', 'fr', 'de', 'ru', 'id', 'ja', 'zh', 'hi'] as const;
export type Lang = (typeof STORE_LANGS)[number];

type Lines = readonly [string, string];

export const COPY: Record<Lang, readonly Lines[]> = {
  en: [
    ['SURVIVE', 'THE HORDE!'],
    ['DEFEAT', 'GIANT BOSSES'],
    ['EVOLVE', '13 SKILLS'],
    ['COLLECT', 'EPIC GEAR'],
    ['PETS FIGHT', 'BY YOUR SIDE'],
    ['EXPLORE', '10 WORLDS'],
    ['ONE THUMB', 'NONSTOP ACTION'],
    ['DAILY QUESTS', '& LOOT CRATES'],
  ],
  pt: [
    ['SOBREVIVA', 'À HORDA!'],
    ['DERROTE', 'CHEFES GIGANTES'],
    ['EVOLUA', '13 HABILIDADES'],
    ['COLECIONE', 'EQUIPAMENTOS ÉPICOS'],
    ['PETS LUTAM', 'AO SEU LADO'],
    ['EXPLORE', '10 MUNDOS'],
    ['UM DEDO SÓ', 'AÇÃO SEM PARAR'],
    ['MISSÕES DIÁRIAS', 'E BAÚS DE PRÊMIOS'],
  ],
  es: [
    ['¡SOBREVIVE', 'A LA HORDA!'],
    ['DERROTA', 'JEFES GIGANTES'],
    ['EVOLUCIONA', '13 HABILIDADES'],
    ['CONSIGUE', 'EQUIPO ÉPICO'],
    ['MASCOTAS QUE', 'LUCHAN CONTIGO'],
    ['EXPLORA', '10 MUNDOS'],
    ['UN SOLO DEDO', 'ACCIÓN SIN PARAR'],
    ['MISIONES DIARIAS', 'Y COFRES DE BOTÍN'],
  ],
  fr: [
    ['SURVIS', 'À LA HORDE !'],
    ['BATS DES', 'BOSS GÉANTS'],
    ['FAIS ÉVOLUER', '13 COMPÉTENCES'],
    ['COLLECTIONNE', 'DU MATÉRIEL ÉPIQUE'],
    ['TES FAMILIERS', 'COMBATTENT AVEC TOI'],
    ['EXPLORE', '10 MONDES'],
    ['UN SEUL POUCE', 'ACTION NON-STOP'],
    ['QUÊTES DU JOUR', 'ET COFFRES À BUTIN'],
  ],
  de: [
    ['ÜBERLEBE', 'DIE HORDE!'],
    ['BESIEGE', 'RIESIGE BOSSE'],
    ['ENTWICKLE', '13 FÄHIGKEITEN'],
    ['SAMMLE', 'EPISCHE AUSRÜSTUNG'],
    ['HAUSTIERE', 'KÄMPFEN MIT DIR'],
    ['ERKUNDE', '10 WELTEN'],
    ['EIN DAUMEN', 'ACTION OHNE PAUSE'],
    ['TÄGLICHE QUESTS', '& BEUTEKISTEN'],
  ],
  ru: [
    ['ВЫСТОЙ', 'ПРОТИВ ОРДЫ!'],
    ['ПОБЕДИ', 'ГИГАНТСКИХ БОССОВ'],
    ['РАЗВИВАЙ', '13 НАВЫКОВ'],
    ['СОБИРАЙ', 'ЭПИЧЕСКОЕ СНАРЯЖЕНИЕ'],
    ['ПИТОМЦЫ', 'СРАЖАЮТСЯ С ТОБОЙ'],
    ['ИССЛЕДУЙ', '10 МИРОВ'],
    ['ОДИН ПАЛЕЦ', 'ЭКШЕН БЕЗ ОСТАНОВКИ'],
    ['ЕЖЕДНЕВНЫЕ ЗАДАНИЯ', 'И СУНДУКИ С ДОБЫЧЕЙ'],
  ],
  id: [
    ['BERTAHAN', 'DARI GEROMBOLAN!'],
    ['KALAHKAN', 'BOS RAKSASA'],
    ['EVOLUSIKAN', '13 SKILL'],
    ['KUMPULKAN', 'GEAR EPIK'],
    ['PET BERTARUNG', 'DI SISIMU'],
    ['JELAJAHI', '10 DUNIA'],
    ['SATU JEMPOL', 'AKSI TANPA HENTI'],
    ['MISI HARIAN', '& PETI HADIAH'],
  ],
  ja: [
    ['大群を', '生きのびろ！'],
    ['巨大ボスを', '倒せ！'],
    ['13のスキルを', '進化させよう'],
    ['最強装備を', '集めよう'],
    ['ペットが', '一緒に戦う'],
    ['10の世界を', '冒険しよう'],
    ['片手でかんたん', '止まらないアクション'],
    ['デイリー任務と', 'お宝ボックス'],
  ],
  zh: [
    ['抵御怪潮', '活下去！'],
    ['击败', '巨型首领'],
    ['进化', '13 种技能'],
    ['收集', '史诗装备'],
    ['宠物', '与你并肩作战'],
    ['探索', '10 个世界'],
    ['单指操作', '动作不停歇'],
    ['每日任务', '和战利品宝箱'],
  ],
  hi: [
    ['भीड़ से', 'बच निकलो!'],
    ['विशाल बॉस', 'को हराओ'],
    ['13 स्किल्स', 'को विकसित करो'],
    ['एपिक गियर', 'इकट्ठा करो'],
    ['पेट्स लड़ते हैं', 'आपके साथ'],
    ['10 दुनियाएँ', 'खोजो'],
    ['एक अंगूठा', 'नॉन-स्टॉप एक्शन'],
    ['डेली क्वेस्ट', 'और लूट बॉक्स'],
  ],
};

export const AUTO_AIM: Record<Lang, string> = {
  en: 'AUTO AIM',
  pt: 'MIRA AUTOMÁTICA',
  es: 'PUNTERÍA AUTO',
  fr: 'VISÉE AUTO',
  de: 'AUTO-ZIELEN',
  ru: 'АВТОПРИЦЕЛ',
  id: 'BIDIK OTOMATIS',
  ja: 'オートエイム',
  zh: '自动瞄准',
  hi: 'ऑटो निशाना',
};

/** Headline font per language (Fredoka has Latin only). */
export const LANG_FONT: Record<Lang, string> = {
  en: 'Fredoka',
  pt: 'Fredoka',
  es: 'Fredoka',
  fr: 'Fredoka',
  de: 'Fredoka',
  id: 'Fredoka',
  ru: 'RoundedJP',
  ja: 'RoundedJP',
  zh: 'NotoSC',
  hi: 'Baloo',
};

/** Letter spacing (× size): scripts that join or have no case get none. */
export const SPACING: Record<Lang, number> = { en: 0.05, pt: 0.05, es: 0.05, fr: 0.05, de: 0.05, id: 0.05, ru: 0.03, ja: 0, zh: 0.02, hi: 0 };
