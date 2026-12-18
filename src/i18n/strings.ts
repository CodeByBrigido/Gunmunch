/**
 * Translations, in LANGS order without English:
 * pt, es, fr, de, it, ru, tr, pl, id, vi, ja, ko, zh, hi.
 */
type Row = readonly [string, string, string, string, string, string, string, string, string, string, string, string, string, string];

export const STRINGS: Record<string, Row> = {
  // Navigation and hub
  Dungeons: ['Masmorras', 'Mazmorras', 'Donjons', 'Dungeons', 'Dungeon', 'Подземелья', 'Zindanlar', 'Lochy', 'Dungeon', 'Hầm ngục', 'ダンジョン', '던전', '地牢', 'कालकोठरी'],
  Hero: ['Herói', 'Héroe', 'Héros', 'Held', 'Eroe', 'Герой', 'Kahraman', 'Bohater', 'Pahlawan', 'Anh hùng', 'ヒーロー', '영웅', '英雄', 'नायक'],
  Battle: ['Batalha', 'Batalla', 'Combat', 'Kampf', 'Battaglia', 'Битва', 'Savaş', 'Bitwa', 'Pertempuran', 'Chiến đấu', 'バトル', '전투', '战斗', 'युद्ध'],
  Map: ['Mapa', 'Mapa', 'Carte', 'Karte', 'Mappa', 'Карта', 'Harita', 'Mapa', 'Peta', 'Bản đồ', 'マップ', '지도', '地图', 'नक्शा'],
  Shop: ['Loja', 'Tienda', 'Boutique', 'Shop', 'Negozio', 'Магазин', 'Mağaza', 'Sklep', 'Toko', 'Cửa hàng', 'ショップ', '상점', '商店', 'दुकान'],
  Gear: ['Equipamento', 'Equipo', 'Équipement', 'Ausrüstung', 'Equipaggiamento', 'Снаряжение', 'Ekipman', 'Ekwipunek', 'Perlengkapan', 'Trang bị', '装備', '장비', '装备', 'उपकरण'],
  Talents: ['Talentos', 'Talentos', 'Talents', 'Talente', 'Talenti', 'Таланты', 'Yetenekler', 'Talenty', 'Bakat', 'Thiên phú', 'タレント', '특성', '天赋', 'प्रतिभा'],
  All: ['Todos', 'Todo', 'Tout', 'Alle', 'Tutti', 'Все', 'Tümü', 'Wszystko', 'Semua', 'Tất cả', 'すべて', '전체', '全部', 'सभी'],
  Play: ['Jogar', 'Jugar', 'Jouer', 'Spielen', 'Gioca', 'Играть', 'Oyna', 'Graj', 'Main', 'Chơi', 'プレイ', '플레이', '开始', 'खेलें'],
  'Hard mode': ['Modo difícil', 'Modo difícil', 'Mode difficile', 'Schwer', 'Modalità difficile', 'Сложный режим', 'Zor mod', 'Tryb trudny', 'Mode sulit', 'Chế độ khó', 'ハードモード', '하드 모드', '困难模式', 'कठिन मोड'],
  'Tougher foes': ['Inimigos mais fortes', 'Enemigos más duros', 'Ennemis plus coriaces', 'Stärkere Gegner', 'Nemici più forti', 'Враги сильнее', 'Daha güçlü düşmanlar', 'Silniejsi wrogowie', 'Musuh lebih kuat', 'Kẻ thù mạnh hơn', '敵が強い', '더 강한 적', '敌人更强', 'कठिन दुश्मन'],
  loot: ['saque', 'botín', 'butin', 'Beute', 'bottino', 'добыча', 'ganimet', 'łup', 'jarahan', 'chiến lợi phẩm', '報酬', '보상', '战利品', 'लूट'],
  Stage: ['Fase', 'Fase', 'Niveau', 'Stufe', 'Livello', 'Этап', 'Bölüm', 'Etap', 'Tahap', 'Màn', 'ステージ', '스테이지', '关卡', 'चरण'],
  Boss: ['Chefe', 'Jefe', 'Boss', 'Boss', 'Boss', 'Босс', 'Boss', 'Boss', 'Bos', 'Trùm', 'ボス', '보스', '首领', 'बॉस'],

  // Dungeons
  'Gold farm': ['Farm de ouro', 'Granja de oro', "Farm d'or", 'Goldfarm', "Farm d'oro", 'Добыча золота', 'Altın çiftliği', 'Farma złota', 'Ladang emas', 'Cày vàng', 'ゴールド稼ぎ', '골드 파밍', '刷金币', 'सोना फ़ार्म'],
  'Rune farm': ['Farm de runas', 'Granja de runas', 'Farm de runes', 'Runenfarm', 'Farm di rune', 'Добыча рун', 'Rün çiftliği', 'Farma run', 'Ladang rune', 'Cày rune', 'ルーン稼ぎ', '룬 파밍', '刷符文', 'रून फ़ार्म'],
  'Gear crates': ['Caixas de equipamento', 'Cajas de equipo', "Caisses d'équipement", 'Ausrüstungskisten', 'Casse di equipaggiamento', 'Ящики снаряжения', 'Ekipman sandıkları', 'Skrzynie z ekwipunkiem', 'Peti perlengkapan', 'Rương trang bị', '装備箱', '장비 상자', '装备箱', 'उपकरण बक्से'],
  'More dungeons coming soon': ['Mais masmorras em breve', 'Más mazmorras pronto', "D'autres donjons bientôt", 'Weitere Dungeons folgen bald', 'Altri dungeon in arrivo', 'Скоро новые подземелья', 'Yakında yeni zindanlar', 'Więcej lochów wkrótce', 'Dungeon lain segera hadir', 'Sắp có thêm hầm ngục', '新ダンジョン近日登場', '새 던전 곧 추가', '更多地牢即将推出', 'और कालकोठरी जल्द आ रही हैं'],
  Enter: ['Entrar', 'Entrar', 'Entrer', 'Betreten', 'Entra', 'Войти', 'Gir', 'Wejdź', 'Masuk', 'Vào', '入場', '입장', '进入', 'प्रवेश'],
  Level: ['Nível', 'Nivel', 'Niveau', 'Stufe', 'Livello', 'Уровень', 'Seviye', 'Poziom', 'Level', 'Cấp', 'レベル', '레벨', '等级', 'स्तर'],
  Reward: ['Recompensa', 'Recompensa', 'Récompense', 'Belohnung', 'Ricompensa', 'Награда', 'Ödül', 'Nagroda', 'Hadiah', 'Phần thưởng', '報酬', '보상', '奖励', 'इनाम'],

  // Gear
  Equip: ['Equipar', 'Equipar', 'Équiper', 'Anlegen', 'Equipaggia', 'Надеть', 'Kuşan', 'Załóż', 'Pakai', 'Trang bị', '装備する', '장착', '装备', 'पहनें'],
  Pets: ['Pets', 'Mascotas', 'Familiers', 'Begleiter', 'Cuccioli', 'Питомцы', 'Evcil', 'Zwierzaki', 'Peliharaan', 'Thú cưng', 'ペット', '펫', '宠物', 'पालतू'],
  Unlock: ['Desbloquear', 'Desbloquear', 'Débloquer', 'Freischalten', 'Sblocca', 'Открыть', 'Aç', 'Odblokuj', 'Buka', 'Mở khóa', '解放', '잠금 해제', '解锁', 'अनलॉक'],
  Take: ['Levar', 'Llevar', 'Emmener', 'Mitnehmen', 'Porta', 'Взять', 'Al', 'Zabierz', 'Bawa', 'Mang theo', '連れていく', '데려가기', '携带', 'साथ लें'],
  'With you': ['Com você', 'Contigo', 'Avec toi', 'Dabei', 'Con te', 'С вами', 'Yanında', 'Z tobą', 'Bersamamu', 'Đi cùng', '同行中', '동행 중', '同行中', 'साथ में'],
  Equipped: ['Equipado', 'Equipado', 'Équipé', 'Angelegt', 'Equipaggiato', 'Надето', 'Kuşanıldı', 'Założone', 'Dipakai', 'Đã trang bị', '装備中', '장착됨', '已装备', 'पहना हुआ'],
  Fuse: ['Fundir', 'Fusionar', 'Fusionner', 'Verschmelzen', 'Fondi', 'Слить', 'Birleştir', 'Połącz', 'Gabung', 'Hợp nhất', '合成', '합성', '融合', 'मिलाएँ'],
  Common: ['Comum', 'Común', 'Commun', 'Gewöhnlich', 'Comune', 'Обычный', 'Sıradan', 'Zwykły', 'Biasa', 'Thường', 'コモン', '일반', '普通', 'सामान्य'],
  Rare: ['Raro', 'Raro', 'Rare', 'Selten', 'Raro', 'Редкий', 'Nadir', 'Rzadki', 'Langka', 'Hiếm', 'レア', '희귀', '稀有', 'दुर्लभ'],
  Epic: ['Épico', 'Épico', 'Épique', 'Episch', 'Epico', 'Эпический', 'Destansı', 'Epicki', 'Epik', 'Sử thi', 'エピック', '영웅', '史诗', 'महाकाव्य'],
  Legendary: ['Lendário', 'Legendario', 'Légendaire', 'Legendär', 'Leggendario', 'Легендарный', 'Efsanevi', 'Legendarny', 'Legendaris', 'Huyền thoại', 'レジェンド', '전설', '传说', 'पौराणिक'],
  Mythic: ['Mítico', 'Mítico', 'Mythique', 'Mythisch', 'Mitico', 'Мифический', 'Mitik', 'Mityczny', 'Mitos', 'Thần thoại', 'ミシック', '신화', '神话', 'मिथिक'],

  // Run screens
  VICTORY: ['VITÓRIA', 'VICTORIA', 'VICTOIRE', 'SIEG', 'VITTORIA', 'ПОБЕДА', 'ZAFER', 'ZWYCIĘSTWO', 'MENANG', 'CHIẾN THẮNG', '勝利', '승리', '胜利', 'जीत'],
  DEFEAT: ['DERROTA', 'DERROTA', 'DÉFAITE', 'NIEDERLAGE', 'SCONFITTA', 'ПОРАЖЕНИЕ', 'YENİLGİ', 'PORAŻKA', 'KALAH', 'THẤT BẠI', '敗北', '패배', '失败', 'हार'],
  Bonus: ['Bônus', 'Bono', 'Bonus', 'Bonus', 'Bonus', 'Бонус', 'Bonus', 'Bonus', 'Bonus', 'Thưởng', 'ボーナス', '보너스', '奖励', 'बोनस'],
  Home: ['Início', 'Inicio', 'Accueil', 'Start', 'Home', 'Домой', 'Ana sayfa', 'Start', 'Beranda', 'Trang chủ', 'ホーム', '홈', '主页', 'होम'],
  Paused: ['Pausado', 'En pausa', 'Pause', 'Pausiert', 'In pausa', 'Пауза', 'Duraklatıldı', 'Pauza', 'Jeda', 'Tạm dừng', '一時停止', '일시 정지', '已暂停', 'रुका हुआ'],
  Resume: ['Continuar', 'Continuar', 'Reprendre', 'Weiter', 'Riprendi', 'Продолжить', 'Devam', 'Wznów', 'Lanjut', 'Tiếp tục', '再開', '계속', '继续', 'जारी रखें'],
  'Restart mission': ['Reiniciar missão', 'Reiniciar misión', 'Recommencer', 'Mission neu starten', 'Ricomincia missione', 'Начать заново', 'Görevi yeniden başlat', 'Zacznij od nowa', 'Ulangi misi', 'Chơi lại', 'やり直す', '다시 시작', '重新开始', 'फिर से शुरू'],
  'Quit mission': ['Sair da missão', 'Abandonar misión', 'Quitter la mission', 'Mission beenden', 'Abbandona missione', 'Выйти', 'Görevden çık', 'Opuść misję', 'Keluar misi', 'Thoát', '中断する', '그만두기', '退出任务', 'मिशन छोड़ें'],
  'Level up!': ['Subiu de nível!', '¡Subes de nivel!', 'Niveau supérieur !', 'Level-up!', 'Livello su!', 'Новый уровень!', 'Seviye atladın!', 'Awans!', 'Naik level!', 'Lên cấp!', 'レベルアップ！', '레벨 업!', '升级！', 'लेवल अप!'],
  'New weapon': ['Nova arma', 'Nueva arma', 'Nouvelle arme', 'Neue Waffe', 'Nuova arma', 'Новое оружие', 'Yeni silah', 'Nowa broń', 'Senjata baru', 'Vũ khí mới', '新武器', '새 무기', '新武器', 'नया हथियार'],
  'New skill': ['Nova habilidade', 'Nueva habilidad', 'Nouvelle compétence', 'Neue Fähigkeit', 'Nuova abilità', 'Новый навык', 'Yeni yetenek', 'Nowa umiejętność', 'Skill baru', 'Kỹ năng mới', '新スキル', '새 스킬', '新技能', 'नया कौशल'],
  Recovery: ['Recuperação', 'Recuperación', 'Soin', 'Heilung', 'Cura', 'Лечение', 'İyileşme', 'Leczenie', 'Pemulihan', 'Hồi phục', '回復', '회복', '恢复', 'रिकवरी'],
  Evolve: ['Evoluir', 'Evolucionar', 'Évoluer', 'Entwickeln', 'Evolvi', 'Эволюция', 'Evrimleş', 'Ewolucja', 'Evolusi', 'Tiến hóa', '進化', '진화', '进化', 'विकास'],
  'Spin again': ['Girar de novo', 'Girar otra vez', 'Relancer', 'Nochmal drehen', 'Gira ancora', 'Ещё раз', 'Tekrar çevir', 'Zakręć ponownie', 'Putar lagi', 'Quay lại', 'もう一回', '다시 돌리기', '再转一次', 'फिर घुमाएँ'],
  'Touch and drag anywhere to move': ['Toque e arraste para mover', 'Toca y arrastra para moverte', 'Touchez et glissez pour bouger', 'Tippen und ziehen zum Bewegen', 'Tocca e trascina per muoverti', 'Коснись и тяни, чтобы двигаться', 'Hareket için dokun ve sürükle', 'Dotknij i przeciągnij, aby się ruszać', 'Sentuh dan geser untuk bergerak', 'Chạm và kéo để di chuyển', 'タッチしてドラッグで移動', '터치하고 드래그해서 이동', '按住拖动即可移动', 'चलने के लिए छूकर खींचें'],
  Kills: ['Abates', 'Bajas', 'Éliminations', 'Kills', 'Uccisioni', 'Убийства', 'Öldürme', 'Zabicia', 'Kill', 'Hạ gục', '撃破', '처치', '击杀', 'किल'],
  'Enraged!': ['Enfurecido!', '¡Enfurecido!', 'Enragé !', 'Rasend!', 'Infuriato!', 'В ярости!', 'Öfkelendi!', 'Wściekły!', 'Mengamuk!', 'Nổi điên!', '激怒！', '분노!', '狂暴！', 'क्रोधित!'],
  'Boss down!': ['Chefe derrotado!', '¡Jefe derrotado!', 'Boss vaincu !', 'Boss besiegt!', 'Boss sconfitto!', 'Босс повержен!', 'Boss yenildi!', 'Boss pokonany!', 'Bos kalah!', 'Hạ trùm!', 'ボス撃破！', '보스 처치!', '首领被击败！', 'बॉस हारा!'],

  // Mission banners
  'Swarm rush!': ['Horda chegando!', '¡Enjambre!', "Ruée de l'essaim !", 'Schwarmangriff!', 'Sciame in arrivo!', 'Нашествие роя!', 'Sürü saldırısı!', 'Atak roju!', 'Serbuan kawanan!', 'Bầy đàn tràn tới!', '群れの襲来！', '무리 습격!', '虫群来袭！', 'झुंड का हमला!'],
  'Runners incoming!': ['Corredores chegando!', '¡Vienen corredores!', 'Coureurs en approche !', 'Läufer im Anmarsch!', 'Arrivano i corridori!', 'Бегуны близко!', 'Koşucular geliyor!', 'Biegacze nadchodzą!', 'Pelari datang!', 'Kẻ chạy nhanh tới!', 'ランナー接近！', '러너 접근!', '疾行者来袭！', 'धावक आ रहे हैं!'],
  'Elite Crusher approaching': ['Esmagador de elite se aproxima', 'Se acerca un Triturador élite', "Broyeur d'élite en approche", 'Elite-Zermalmer naht', 'Frantumatore élite in arrivo', 'Приближается элитный Дробитель', 'Elit Ezici yaklaşıyor', 'Nadchodzi elitarny Miażdżyciel', 'Penghancur elite mendekat', 'Kẻ nghiền tinh nhuệ đang tới', 'エリート・クラッシャー接近', '엘리트 크러셔 접근', '精英碾压者逼近', 'एलीट क्रशर आ रहा है'],
  'Elite Crusher!': ['Esmagador de elite!', '¡Triturador élite!', "Broyeur d'élite !", 'Elite-Zermalmer!', 'Frantumatore élite!', 'Элитный Дробитель!', 'Elit Ezici!', 'Elitarny Miażdżyciel!', 'Penghancur elite!', 'Kẻ nghiền tinh nhuệ!', 'エリート・クラッシャー！', '엘리트 크러셔!', '精英碾压者！', 'एलीट क्रशर!'],
  'Elite Skitters!': ['Skitters de elite!', '¡Skitters élite!', "Skitters d'élite !", 'Elite-Skitter!', 'Skitter élite!', 'Элитные скиттеры!', 'Elit Skitterlar!', 'Elitarne Skittery!', 'Skitter elite!', 'Skitter tinh nhuệ!', 'エリート・スキッター！', '엘리트 스키터!', '精英疾蛛！', 'एलीट स्किटर!'],
  'Elites!': ['Elites!', '¡Élites!', 'Élites !', 'Elite!', 'Élite!', 'Элита!', 'Elitler!', 'Elita!', 'Elite!', 'Tinh nhuệ!', 'エリート！', '엘리트!', '精英！', 'एलीट!'],
  'Everything is coming!': ['Vem tudo!', '¡Viene todo!', 'Tout arrive !', 'Alles kommt!', 'Arriva tutto!', 'Идут все!', 'Hepsi geliyor!', 'Nadciąga wszystko!', 'Semua datang!', 'Tất cả đang tới!', '総攻撃！', '총공격!', '全员来袭！', 'सब आ रहे हैं!'],
  'Two Elite Crushers!': ['Dois Esmagadores de elite!', '¡Dos Trituradores élite!', "Deux Broyeurs d'élite !", 'Zwei Elite-Zermalmer!', 'Due Frantumatori élite!', 'Два элитных Дробителя!', 'İki Elit Ezici!', 'Dwóch elitarnych Miażdżycieli!', 'Dua Penghancur elite!', 'Hai Kẻ nghiền tinh nhuệ!', 'エリート・クラッシャー2体！', '엘리트 크러셔 2마리!', '两个精英碾压者！', 'दो एलीट क्रशर!'],
  'A huge swarm is coming in 30 seconds!': ['Uma horda enorme em 30 segundos!', '¡Un enjambre enorme en 30 segundos!', 'Un énorme essaim dans 30 secondes !', 'Ein riesiger Schwarm in 30 Sekunden!', 'Uno sciame enorme tra 30 secondi!', 'Огромный рой через 30 секунд!', '30 saniye içinde dev bir sürü!', 'Ogromny rój za 30 sekund!', 'Kawanan besar dalam 30 detik!', 'Bầy đàn khổng lồ sau 30 giây!', '30秒後に大群が来る！', '30초 후 거대한 무리!', '30秒后巨型虫群来袭！', '30 सेकंड में विशाल झुंड!'],
  'A mixed horde is coming in 30 seconds!': ['Uma horda mista em 30 segundos!', '¡Una horda mixta en 30 segundos!', 'Une horde mixte dans 30 secondes !', 'Eine gemischte Horde in 30 Sekunden!', "Un'orda mista tra 30 secondi!", 'Смешанная орда через 30 секунд!', '30 saniye içinde karışık sürü!', 'Mieszana horda za 30 sekund!', 'Gerombolan campuran dalam 30 detik!', 'Đám hỗn hợp sau 30 giây!', '30秒後に混成の群れ！', '30초 후 혼합 무리!', '30秒后混合怪群来袭！', '30 सेकंड में मिली-जुली भीड़!'],
  'A swarm is coming in 30 seconds!': ['Uma horda em 30 segundos!', '¡Un enjambre en 30 segundos!', 'Un essaim dans 30 secondes !', 'Ein Schwarm in 30 Sekunden!', 'Uno sciame tra 30 secondi!', 'Рой через 30 секунд!', '30 saniye içinde sürü!', 'Rój za 30 sekund!', 'Kawanan dalam 30 detik!', 'Bầy đàn sau 30 giây!', '30秒後に群れが来る！', '30초 후 무리!', '30秒后虫群来袭！', '30 सेकंड में झुंड!'],
  'An Elite Crusher appears in 30 seconds!': ['Esmagador de elite em 30 segundos!', '¡Triturador élite en 30 segundos!', "Broyeur d'élite dans 30 secondes !", 'Elite-Zermalmer in 30 Sekunden!', 'Frantumatore élite tra 30 secondi!', 'Элитный Дробитель через 30 секунд!', '30 saniye içinde Elit Ezici!', 'Elitarny Miażdżyciel za 30 sekund!', 'Penghancur elite dalam 30 detik!', 'Kẻ nghiền tinh nhuệ sau 30 giây!', '30秒後にエリート・クラッシャー！', '30초 후 엘리트 크러셔!', '30秒后精英碾压者出现！', '30 सेकंड में एलीट क्रशर!'],
  'An Elite Crusher in 30 seconds!': ['Esmagador de elite em 30 segundos!', '¡Triturador élite en 30 segundos!', "Broyeur d'élite dans 30 secondes !", 'Elite-Zermalmer in 30 Sekunden!', 'Frantumatore élite tra 30 secondi!', 'Элитный Дробитель через 30 секунд!', '30 saniye içinde Elit Ezici!', 'Elitarny Miażdżyciel za 30 sekund!', 'Penghancur elite dalam 30 detik!', 'Kẻ nghiền tinh nhuệ sau 30 giây!', '30秒後にエリート・クラッシャー！', '30초 후 엘리트 크러셔!', '30秒后精英碾压者出现！', '30 सेकंड में एलीट क्रशर!'],
  'An elite pack appears in 30 seconds!': ['Grupo de elite em 30 segundos!', '¡Grupo élite en 30 segundos!', "Meute d'élite dans 30 secondes !", 'Elite-Rudel in 30 Sekunden!', 'Branco élite tra 30 secondi!', 'Элитная стая через 30 секунд!', '30 saniye içinde elit sürü!', 'Elitarne stado za 30 sekund!', 'Kawanan elite dalam 30 detik!', 'Bầy tinh nhuệ sau 30 giây!', '30秒後にエリート集団！', '30초 후 엘리트 무리!', '30秒后精英群出现！', '30 सेकंड में एलीट झुंड!'],
  'Elites in 30 seconds!': ['Elites em 30 segundos!', '¡Élites en 30 segundos!', 'Élites dans 30 secondes !', 'Elite in 30 Sekunden!', 'Élite tra 30 secondi!', 'Элита через 30 секунд!', '30 saniye içinde elitler!', 'Elita za 30 sekund!', 'Elite dalam 30 detik!', 'Tinh nhuệ sau 30 giây!', '30秒後にエリート！', '30초 후 엘리트!', '30秒后精英出现！', '30 सेकंड में एलीट!'],
  'Runners are coming in 30 seconds!': ['Corredores em 30 segundos!', '¡Corredores en 30 segundos!', 'Coureurs dans 30 secondes !', 'Läufer in 30 Sekunden!', 'Corridori tra 30 secondi!', 'Бегуны через 30 секунд!', '30 saniye içinde koşucular!', 'Biegacze za 30 sekund!', 'Pelari dalam 30 detik!', 'Kẻ chạy nhanh sau 30 giây!', '30秒後にランナー！', '30초 후 러너!', '30秒后疾行者来袭！', '30 सेकंड में धावक!'],
  'The boss arrives in 30 seconds!': ['O chefe chega em 30 segundos!', '¡El jefe llega en 30 segundos!', 'Le boss arrive dans 30 secondes !', 'Der Boss kommt in 30 Sekunden!', 'Il boss arriva tra 30 secondi!', 'Босс через 30 секунд!', 'Boss 30 saniye içinde geliyor!', 'Boss za 30 sekund!', 'Bos datang dalam 30 detik!', 'Trùm xuất hiện sau 30 giây!', '30秒後にボス登場！', '30초 후 보스 등장!', '30秒后首领登场！', '30 सेकंड में बॉस!'],
  'Two Elite Crushers appear in 30 seconds!': ['Dois Esmagadores de elite em 30 segundos!', '¡Dos Trituradores élite en 30 segundos!', "Deux Broyeurs d'élite dans 30 secondes !", 'Zwei Elite-Zermalmer in 30 Sekunden!', 'Due Frantumatori élite tra 30 secondi!', 'Два элитных Дробителя через 30 секунд!', '30 saniye içinde iki Elit Ezici!', 'Dwóch elitarnych Miażdżycieli za 30 sekund!', 'Dua Penghancur elite dalam 30 detik!', 'Hai Kẻ nghiền tinh nhuệ sau 30 giây!', '30秒後にエリート・クラッシャー2体！', '30초 후 엘리트 크러셔 2마리!', '30秒后两个精英碾压者出现！', '30 सेकंड में दो एलीट क्रशर!'],

  // Sheets: quests, ranking, profile
  Quests: ['Missões', 'Misiones', 'Quêtes', 'Aufträge', 'Missioni', 'Задания', 'Görevler', 'Zadania', 'Misi', 'Nhiệm vụ', 'クエスト', '퀘스트', '任务', 'क्वेस्ट'],
  Daily: ['Diárias', 'Diarias', 'Quotidiennes', 'Täglich', 'Giornaliere', 'Ежедневные', 'Günlük', 'Dzienne', 'Harian', 'Hằng ngày', 'デイリー', '일일', '每日', 'दैनिक'],
  Weekly: ['Semanais', 'Semanales', 'Hebdomadaires', 'Wöchentlich', 'Settimanali', 'Еженедельные', 'Haftalık', 'Tygodniowe', 'Mingguan', 'Hằng tuần', 'ウィークリー', '주간', '每周', 'साप्ताहिक'],
  Claim: ['Coletar', 'Reclamar', 'Récupérer', 'Abholen', 'Riscatta', 'Забрать', 'Al', 'Odbierz', 'Klaim', 'Nhận', '受け取る', '받기', '领取', 'लें'],
  'Top 10': ['Top 10', 'Top 10', 'Top 10', 'Top 10', 'Top 10', 'Топ-10', 'İlk 10', 'Top 10', '10 Besar', 'Top 10', 'トップ10', '상위 10', '前10名', 'टॉप 10'],
  'Weekly ranking': ['Ranking semanal', 'Ranking semanal', 'Classement hebdo', 'Wochenrangliste', 'Classifica settimanale', 'Рейтинг недели', 'Haftalık sıralama', 'Ranking tygodnia', 'Peringkat mingguan', 'Xếp hạng tuần', '週間ランキング', '주간 랭킹', '每周排行', 'साप्ताहिक रैंकिंग'],
  Stats: ['Estatísticas', 'Estadísticas', 'Stats', 'Statistik', 'Statistiche', 'Статистика', 'İstatistik', 'Statystyki', 'Statistik', 'Thống kê', '統計', '통계', '统计', 'आँकड़े'],
  Awards: ['Conquistas', 'Logros', 'Succès', 'Erfolge', 'Trofei', 'Награды', 'Başarılar', 'Osiągnięcia', 'Prestasi', 'Thành tựu', '実績', '업적', '成就', 'उपलब्धियाँ'],
  Icons: ['Ícones', 'Iconos', 'Icônes', 'Symbole', 'Icone', 'Иконки', 'Simgeler', 'Ikony', 'Ikon', 'Biểu tượng', 'アイコン', '아이콘', '头像', 'आइकन'],
  'Account linked': ['Conta vinculada', 'Cuenta vinculada', 'Compte lié', 'Konto verknüpft', 'Account collegato', 'Аккаунт привязан', 'Hesap bağlandı', 'Konto połączone', 'Akun tertaut', 'Đã liên kết', '連携済み', '계정 연결됨', '已绑定账号', 'खाता जुड़ा'],
  Load: ['Carregar', 'Cargar', 'Charger', 'Laden', 'Carica', 'Загрузить', 'Yükle', 'Wczytaj', 'Muat', 'Tải', '読み込む', '불러오기', '读取', 'लोड'],
  Keep: ['Manter', 'Mantener', 'Garder', 'Behalten', 'Mantieni', 'Оставить', 'Koru', 'Zachowaj', 'Simpan', 'Giữ', '維持する', '유지', '保留', 'रखें'],

  // Shop
  Soon: ['Em breve', 'Pronto', 'Bientôt', 'Bald', 'Presto', 'Скоро', 'Yakında', 'Wkrótce', 'Segera', 'Sắp có', '近日', '곧', '敬请期待', 'जल्द'],
  Crates: ['Caixas', 'Cajas', 'Caisses', 'Kisten', 'Casse', 'Ящики', 'Sandıklar', 'Skrzynie', 'Peti', 'Rương', '箱', '상자', '宝箱', 'बक्से'],
  Gold: ['Ouro', 'Oro', 'Or', 'Gold', 'Oro', 'Золото', 'Altın', 'Złoto', 'Emas', 'Vàng', 'ゴールド', '골드', '金币', 'सोना'],
  Runes: ['Runas', 'Runas', 'Runes', 'Runen', 'Rune', 'Руны', 'Rünler', 'Runy', 'Rune', 'Rune', 'ルーン', '룬', '符文', 'रून'],
  Gems: ['Gemas', 'Gemas', 'Gemmes', 'Edelsteine', 'Gemme', 'Самоцветы', 'Mücevherler', 'Klejnoty', 'Permata', 'Đá quý', 'ジェム', '보석', '宝石', 'रत्न'],
  'Supply Crate': ['Caixa de suprimentos', 'Caja de suministros', 'Caisse de ravitaillement', 'Vorratskiste', 'Cassa di rifornimenti', 'Ящик припасов', 'Erzak sandığı', 'Skrzynia zaopatrzenia', 'Peti pasokan', 'Rương tiếp tế', '補給箱', '보급 상자', '补给箱', 'आपूर्ति बक्सा'],
  'Elite Crate': ['Caixa de elite', 'Caja élite', "Caisse d'élite", 'Elitekiste', 'Cassa élite', 'Элитный ящик', 'Elit sandık', 'Skrzynia elitarna', 'Peti elite', 'Rương tinh nhuệ', 'エリート箱', '엘리트 상자', '精英箱', 'एलीट बक्सा'],
  'Epic Crate': ['Caixa épica', 'Caja épica', 'Caisse épique', 'Epische Kiste', 'Cassa epica', 'Эпический ящик', 'Destansı sandık', 'Skrzynia epicka', 'Peti epik', 'Rương sử thi', 'エピック箱', '영웅 상자', '史诗箱', 'महाकाव्य बक्सा'],
  'Drop rates': ['Chances', 'Probabilidades', "Taux d'obtention", 'Dropchancen', 'Probabilità', 'Шансы', 'Düşme oranları', 'Szanse', 'Peluang', 'Tỉ lệ', '排出率', '획득 확률', '掉落概率', 'ड्रॉप दर'],
  'Only from fusion': ['Só por fusão', 'Solo por fusión', 'Seulement par fusion', 'Nur durch Verschmelzen', 'Solo con fusione', 'Только слиянием', 'Sadece birleştirmeyle', 'Tylko z łączenia', 'Hanya dari gabungan', 'Chỉ từ hợp nhất', '合成のみ', '합성으로만', '仅限融合', 'केवल मिलाने से'],

  // Settings
  Settings: ['Configurações', 'Ajustes', 'Paramètres', 'Einstellungen', 'Impostazioni', 'Настройки', 'Ayarlar', 'Ustawienia', 'Pengaturan', 'Cài đặt', '設定', '설정', '设置', 'सेटिंग्स'],
  Music: ['Música', 'Música', 'Musique', 'Musik', 'Musica', 'Музыка', 'Müzik', 'Muzyka', 'Musik', 'Nhạc', '音楽', '음악', '音乐', 'संगीत'],
  'Sound effects': ['Efeitos sonoros', 'Efectos de sonido', 'Effets sonores', 'Soundeffekte', 'Effetti sonori', 'Звуковые эффекты', 'Ses efektleri', 'Efekty dźwiękowe', 'Efek suara', 'Hiệu ứng âm thanh', '効果音', '효과음', '音效', 'ध्वनि प्रभाव'],
  Language: ['Idioma', 'Idioma', 'Langue', 'Sprache', 'Lingua', 'Язык', 'Dil', 'Język', 'Bahasa', 'Ngôn ngữ', '言語', '언어', '语言', 'भाषा'],
};
